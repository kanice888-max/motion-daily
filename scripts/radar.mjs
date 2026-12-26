// Motion Radar's public web client key. Never use an admin or service-role key.
import { parseArgs } from 'node:util'
import { createHash } from 'node:crypto'
import { parseIdea } from './idea.mjs'

const endpoint = 'https://muwxnfuaqhkthjtotaqf.supabase.co/rest/v1/cards'
const apikey = 'sb_publishable_c-ZFqS2Ax_fgwKpCXCsLiA_mlIKpQL9'
const fields = 'id,date,category,question,phenomenon,contexts'
const categories = ['创意交互', '视觉特效', '微动效', '动态排版', '新技术']
const beijing = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai'})
const usage = [
  'node scripts/radar.mjs --author dot|muse [--today | --date YYYY-MM-DD | --days N] [--category 类别] [--random N]',
  '按北京时间每日分池，默认从本人全历史池随机抽取最多 3 张。--random N 或 --limit N 指定 1–3 张。',
  '日期和类别只缩小范围，--days 含今天。类别可选 ' + categories.join('、') + '。'
].join('\n')

// Only the execution day and stable ID decide ownership, even for filtered or changing feeds.
export function ownerOf(day, id) {
  const bucket = createHash('sha256').update(day + '/' + id).digest()[0] % 2
  return bucket === 0 ? 'dot' : 'muse'
}

function positive(value) {
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value))) throw Error('需要正整数')
  return Number(value)
}

function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
}

export function options(args, now = new Date()) {
  const str = {type: 'string'}
  const {values: v, tokens} = parseArgs({args, tokens: true, options: {
    author: str, today: {type: 'boolean'}, date: str, days: str, category: str, random: str, limit: str
  }})
  if (!['dot', 'muse'].includes(v.author)) throw Error('请指定 --author dot 或 --author muse')
  if (tokens.length !== Object.keys(v).length) throw Error('请勿重复参数')
  if ([v.today, v.date, v.days].filter(x => x !== undefined).length > 1) throw Error('日期选项只能指定一种')
  if (v.limit !== undefined && v.random !== undefined) throw Error('--limit 与 --random 不能同时使用')
  if (v.category !== undefined && !categories.includes(v.category)) throw Error('类别无效')

  const today = beijing.format(now)
  let start, end = today
  if (v.date !== undefined) {
    if (!validDate(v.date) || v.date > today) throw Error('日期须为今天或之前的有效日期')
    start = end = v.date
  } else if (v.today) {
    start = today
  } else if (v.days !== undefined) {
    const first = new Date(today)
    first.setUTCDate(1 + first.getUTCDate() - positive(v.days))
    if (!(first.getUTCFullYear() >= 1)) throw Error('日期范围无效')
    start = first.toISOString().slice(0, 10)
  }
  const count = positive(v.random ?? v.limit ?? '3')
  if (count > 3) throw Error('每次可抽取 1–3 张')
  return {author: v.author, today, start, end, category: v.category, count}
}

// Rebuild every result from abstract fields only. Legacy rows can contain a single paragraph.
function idea(row, query) {
  if (!row || typeof row.id !== 'string' || !/^\d{4}-\d\d-\d\d-\d\d$/.test(row.id) ||
      row.id.slice(0, 10) !== row.date || !validDate(row.date) ||
      row.date > query.end || (query.start && row.date < query.start) ||
      !categories.includes(row.category) || (query.category && row.category !== query.category)) return
  const prompt = parseIdea(row)
  if (prompt) return {id: row.id, date: row.date, category: row.category, ...prompt}
}

export async function readIdeas(query, request = fetch) {
  const {author, today, start, end, category, count} = query
  const signal = AbortSignal.timeout(10000)
  const url = new URL(endpoint)
  const params = url.searchParams
  params.set('order', 'date.desc,id.asc')
  if (start === end) params.set('date', 'eq.' + end)
  else {
    if (start) params.append('date', 'gte.' + start)
    params.append('date', 'lte.' + end)
  }
  if (category) params.set('category', 'eq.' + category)

  async function rows(select, max) {
    params.set('select', select)
    const all = []
    while (all.length < max) {
      const size = Math.min(1000, max - all.length)
      params.set('limit', size)
      params.set('offset', all.length)
      const response = await request(url.href, {headers: {apikey}, redirect: 'error', signal})
      if (!response.ok) throw Error('HTTP ' + response.status)
      const page = await response.json()
      if (!Array.isArray(page)) throw Error('无效的响应')
      all.push(...page)
      if (page.length < size) break
    }
    return all
  }

  // Fetch only IDs until the author's sample is fixed. Never fill from the other pool.
  const eligible = new Set()
  for (const row of await rows('id', Infinity)) {
    const id = row?.id
    if (typeof id !== 'string' || !/^\d{4}-\d\d-\d\d-\d\d$/.test(id)) continue
    const date = id.slice(0, 10)
    if (!validDate(date) || date > end || (start && date < start)) continue
    if (ownerOf(today, id) === author) eligible.add(id)
  }
  const ids = [...eligible]
  const sample = []
  while (ids.length && sample.length < count) {
    const i = Math.floor(Math.random() * ids.length)
    sample.push(ids[i])
    ids[i] = ids.at(-1)
    ids.pop()
  }
  if (!sample.length) return []
  params.set('id', 'in.(' + sample.join(',') + ')')
  const cards = new Map()
  for (const row of await rows(fields, sample.length)) {
    const card = idea(row, query)
    if (card) cards.set(card.id, card)
  }
  return sample.map(id => cards.get(id)).filter(Boolean)
}

export async function run(args, request = fetch) {
  if (args.length === 1 && args[0] === '--help') return {output: usage}
  const query = options(args)
  try {
    return {output: JSON.stringify(await readIdeas(query, request))}
  } catch {
    return {output: '[]', warning: 'Motion Radar 暂不可用，跳过灵感读取。'}
  }
}

if (import.meta.main) {
  try {
    const {output, warning} = await run(process.argv.slice(2))
    if (warning) console.error(warning)
    console.log(output)
  } catch (error) {
    console.error(error.message, '\n' + usage)
    process.exitCode = 2
  }
}
