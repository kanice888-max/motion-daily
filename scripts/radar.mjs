// Motion Radar's public web client key. Never use an admin or service-role key.
import { parseArgs } from 'node:util'
import { createHash } from 'node:crypto'
import { parseIdea } from './idea.mjs'

const endpoint = 'https://muwxnfuaqhkthjtotaqf.supabase.co/rest/v1/cards'
const apikey = 'sb_publishable_c-ZFqS2Ax_fgwKpCXCsLiA_mlIKpQL9'
const fields = 'id,date,category,question,phenomenon,contexts'
const categories = ['创意交互', '视觉特效', '微动效', '动态排版', '新技术']
const beijing = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai'})
const DEFAULT_COUNT = 8
const MAX_COUNT = 12
const EXTRA_COUNT = 4
const RECENT_DAYS = 7
const usage = [
  'node scripts/radar.mjs --author dot|muse [--today | --date YYYY-MM-DD | --days N] [--category 类别] [--random N | --limit N] [--exclude ID,ID,...]',
  `按北京时间每日分池，默认从本人池抽取最多 ${DEFAULT_COUNT} 张，优先覆盖不同类别，兼顾近 ${RECENT_DAYS} 天与历史。可指定 1–${MAX_COUNT} 张。`,
  `补充抽取用 --exclude 排除首批全部编号，最多补 ${EXTRA_COUNT} 张，累计不超过 ${MAX_COUNT} 张。`,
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

function validId(id) {
  return typeof id === 'string' && /^\d{4}-\d\d-\d\d-\d\d$/.test(id) && validDate(id.slice(0, 10))
}

export function options(args, now = new Date()) {
  const str = {type: 'string'}
  const {values: v, tokens} = parseArgs({args, tokens: true, options: {
    author: str, today: {type: 'boolean'}, date: str, days: str, category: str, random: str, limit: str, exclude: str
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
  const excluded = new Set()
  if (v.exclude !== undefined) {
    for (const id of v.exclude.split(',')) {
      if (!validId(id) || id.slice(0, 10) > today) throw Error('排除编号无效')
      if (excluded.has(id)) throw Error('排除编号重复')
      excluded.add(id)
    }
  }
  const max = excluded.size ? Math.min(EXTRA_COUNT, MAX_COUNT - excluded.size) : MAX_COUNT
  if (max < 1) throw Error(`累计最多读取 ${MAX_COUNT} 张`)
  const count = positive(v.random ?? v.limit ?? String(Math.min(DEFAULT_COUNT, max)))
  if (count > max) throw Error(`本次可抽取 1–${max} 张`)
  return {author: v.author, today, start, end, category: v.category, count, excluded}
}

function matches(row, query) {
  return validId(row?.id) && row.id.slice(0, 10) === row.date &&
    row.date <= query.end && (!query.start || row.date >= query.start) &&
    categories.includes(row.category) && (!query.category || row.category === query.category)
}

// Rebuild every result from abstract fields only. Legacy rows can contain a single paragraph.
function idea(row, query) {
  if (!matches(row, query)) return
  const prompt = parseIdea(row)
  if (prompt) return {id: row.id, date: row.date, category: row.category, ...prompt}
}

function takeRandom(items, random) {
  const i = Math.floor(random() * items.length)
  const value = items[i]
  items[i] = items.at(-1)
  items.pop()
  return value
}

function sampleIds(eligible, {today, count}, random) {
  const cutoff = new Date(Date.parse(today) - (RECENT_DAYS - 1) * 86400000).toISOString().slice(0, 10)
  const groups = new Map()
  for (const {id, category, date} of eligible.values()) {
    if (!groups.has(category)) groups.set(category, {recent: [], older: [], used: 0})
    const group = groups.get(category)
    const bucket = date >= cutoff ? group.recent : group.older
    bucket.push(id)
  }

  // Cover each available category first. Allocate single-period categories
  // before flexible ones so the latter can balance the two date ranges.
  const sample = []
  let recentCount = 0
  while (sample.length < count && sample.length < eligible.size) {
    const available = [...groups.values()].filter(g => g.recent.length || g.older.length)
    const fresh = available.filter(g => !g.used)
    let pool = fresh.length ? fresh : available
    if (fresh.length && count - sample.length >= fresh.length) {
      const fixed = fresh.filter(g => !g.recent.length || !g.older.length)
      if (fixed.length) pool = fixed
    }
    const preferRecent = recentCount * 2 === sample.length
      ? random() < 0.5 : recentCount * 2 < sample.length
    const preferred = pool.filter(g => (preferRecent ? g.recent : g.older).length)
    if (preferred.length) pool = preferred
    const fewest = Math.min(...pool.map(g => g.used))
    const group = takeRandom(pool.filter(g => g.used === fewest), random)
    const recent = group.recent.length && (preferRecent || !group.older.length)
    sample.push(takeRandom(recent ? group.recent : group.older, random))
    if (recent) recentCount++
    group.used++
  }
  // Do not present coverage order as a ranking.
  return Array.from({length: sample.length}, () => takeRandom(sample, random))
}

// Only emit known codes. Fetch errors and response bodies may contain URLs or credentials.
const failureTypes = [
  ['PERMISSION', ['EACCES', 'EPERM', 'ERR_ACCESS_DENIED']],
  ['DNS', ['ENOTFOUND', 'EAI_AGAIN', 'EAI_FAIL']],
  ['TIMEOUT', ['ETIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT']],
  ['NETWORK', ['ECONNREFUSED', 'ECONNRESET', 'ENETUNREACH', 'EHOSTUNREACH', 'UND_ERR_SOCKET']],
  ['TLS', ['CERT_HAS_EXPIRED', 'ERR_TLS_CERT_ALTNAME_INVALID', 'UNABLE_TO_VERIFY_LEAF_SIGNATURE',
    'UNABLE_TO_GET_ISSUER_CERT_LOCALLY', 'SELF_SIGNED_CERT_IN_CHAIN', 'DEPTH_ZERO_SELF_SIGNED_CERT']]
]

function requestFailure(error) {
  // Node fetch wraps socket errors in cause, sometimes inside an AggregateError.
  const errors = new Set([error])
  for (const e of errors) {
    if (e?.cause) errors.add(e.cause)
    if (e instanceof AggregateError) for (const child of e.errors) errors.add(child)
    if (e?.name === 'TimeoutError') return ['TIMEOUT', 'TimeoutError']
    for (const [kind, codes] of failureTypes) {
      if (codes.includes(e?.code)) return [kind, e.code]
    }
  }
  if (error instanceof SyntaxError) return ['RESPONSE', 'INVALID_JSON']
  return ['UNKNOWN', 'READ_FAILED']
}

class RadarReadError extends Error {
  constructor(stage, kind, code) {
    const action = kind === 'PERMISSION' || kind === 'DNS'
      ? '请核对运行环境的联网权限。仅在确认受限且获准后重跑原命令一次，否则跳过。'
      : '跳过本次读取，不重试。'
    super(`Motion Radar [stage=${stage} kind=${kind} code=${code}] ${action}`)
  }
}

async function readPage(request, url, signal, stage) {
  try {
    const response = await request(url.href, {headers: {apikey}, redirect: 'error', signal})
    if (!response.ok) {
      const status = response.status
      const code = Number.isInteger(status) && status >= 100 && status <= 599 ? 'HTTP_' + status : 'HTTP_ERROR'
      throw new RadarReadError(stage, status === 401 || status === 403 ? 'API_AUTH' : 'HTTP', code)
    }
    const page = await response.json()
    if (!Array.isArray(page)) throw new RadarReadError(stage, 'RESPONSE', 'INVALID_SHAPE')
    return page
  } catch (error) {
    if (error instanceof RadarReadError) throw error
    throw new RadarReadError(stage, ...requestFailure(error))
  }
}

export async function readIdeas(query, request = fetch, random = Math.random) {
  const {author, today, start, end, category, excluded} = query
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

  async function rows(stage, select, max) {
    params.set('select', select)
    const all = []
    while (all.length < max) {
      const size = Math.min(1000, max - all.length)
      params.set('limit', size)
      params.set('offset', all.length)
      const page = await readPage(request, url, signal, stage)
      all.push(...page)
      if (page.length < size) break
    }
    return all
  }

  // Only fetch abstract text for the final selection in this author's pool.
  const eligible = new Map()
  for (const row of await rows('metadata', 'id,date,category', Infinity)) {
    if (!matches(row, query) || excluded.has(row.id) || eligible.has(row.id)) continue
    if (ownerOf(today, row.id) === author) eligible.set(row.id, row)
  }
  const sample = sampleIds(eligible, query, random)
  if (!sample.length) return []
  params.set('id', 'in.(' + sample.join(',') + ')')
  const cards = new Map()
  for (const row of await rows('abstract', fields, sample.length)) {
    if (!sample.includes(row?.id) || row.category !== eligible.get(row.id).category) continue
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
  } catch (error) {
    const diagnostic = error instanceof RadarReadError ? error : new RadarReadError('processing', 'UNKNOWN', 'READ_FAILED')
    return {output: '[]', warning: diagnostic.message}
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
