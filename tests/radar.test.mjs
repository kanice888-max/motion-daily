import test from 'node:test'
import assert from 'node:assert/strict'
import {options, readIdeas, run, ownerOf} from '../scripts/radar.mjs'

const now = new Date('2026-12-31T16:00:00Z')
const author = ['--author', 'muse']
const config = (...args) => options([...author, ...args], now)
const row = {
  id: '2026-12-31-01', date: '2026-12-31', category: '微动效',
  question: '如何表现阻力？', contexts: '试试换挡',
  phenomenon: '视觉特征：刻度\r\n运动规律: 减速\n交互逻辑：拖动\n技术线索：阻尼',
  title: '原作', source_url: 'https://example.org', image_url: 'poster', code_url: 'code'
}
const mock = data => async () => Response.json(data)

const metadata = ({id, date, category}) => ({id, date, category})

test('default samples metadata before requesting abstract fields only', async () => {
  let calls = 0
  assert.equal(config().count, 8)
  assert.equal(config().start, undefined)
  const cards = await readIdeas(config(), async (href, init) => {
    calls++
    const url = new URL(href)
    assert.equal(url.protocol, 'https:')
    assert.equal(url.pathname, '/rest/v1/cards')
    assert.equal(url.searchParams.get('order'), 'date.desc,id.asc')
    assert.equal(url.searchParams.get('date'), 'lte.2027-01-01')
    assert.equal(init.method ?? 'GET', 'GET')
    assert.equal(init.redirect, 'error')
    assert.ok(init.signal instanceof AbortSignal)
    assert.ok(init.headers.apikey.startsWith('sb_publishable_'))
    if (calls === 1) {
      assert.equal(url.searchParams.get('select'), 'id,date,category')
      return Response.json([metadata(row)])
    }
    assert.equal(url.searchParams.get('select'), 'id,date,category,question,phenomenon,contexts')
    assert.equal(url.searchParams.get('limit'), '1')
    return Response.json([row])
  })
  assert.equal(calls, 2)
  assert.deepEqual(cards, [{
    id: row.id, date: row.date, category: row.category, question: row.question,
    principle: '刻度 减速', extension: row.contexts
  }])
})

test('Beijing midnight, year boundary, leap day and combined filters', async () => {
  assert.equal(config('--today').start, '2027-01-01')
  assert.equal(options([...author,'--today'], new Date(now - 1)).start, '2026-12-31')
  assert.equal(config('--date','2024-02-29').end, '2024-02-29')
  assert.equal(config('--days','1').start, '2027-01-01')
  const combined = config('--days','7','--category','微动效','--limit','2')
  assert.equal(combined.count, 2)
  await readIdeas(combined, async href => {
    const params = new URL(href).searchParams
    assert.deepEqual(params.getAll('date'), ['gte.2026-12-26', 'lte.2027-01-01'])
    assert.equal(params.get('category'), 'eq.微动效')
    return Response.json([])
  })
  assert.deepEqual(await readIdeas(config('--today'), mock([row])), [])
  assert.deepEqual(await readIdeas(config('--category','动态排版'), mock([row])), [])
})

test('invalid arguments are rejected before any request', () => {
  assert.throws(() => options([]), /--author/)
  assert.throws(() => options(['--author','both']), /--author/)
  assert.throws(() => config('--author','dot'))
  for (const flag of ['--limit', '--random']) {
    assert.equal(config(flag, '12').count, 12)
    assert.throws(() => config(flag, '13'))
    assert.throws(() => config(flag, '0'))
  }
  for (const args of [['--days','0'], ['--limit','-1'], ['--date','2026-02-29'],
    ['--date','2027-01-02'], ['--random','51'], ['--random','2','--limit','1'],
    ['--days','1','--today'], ['--category','unknown'], ['--today','--today'],
    ['--select','*'], ['--date'], ['--url','https://example.org']]) {
    assert.throws(() => config(...args))
  }
})

test('legacy rows, duplicate IDs, invalid data and links in abstract text', async () => {
  const cards = await readIdeas(config('--days','7'), mock([
    null, {}, {...row, question: ''}, {...row, contexts: 'https://example.org'},
    {...row, question: '<a>link</a>'}, {...row, phenomenon: 'www.example.org'},
    {...row, id: '2026-12-31-02', phenomenon: '旧版描述'}, row, row
  ]))
  assert.equal(cards.length, 2)
  assert.deepEqual(new Set(cards.map(c=>c.principle)), new Set(['旧版描述','刻度 减速']))
  assert.ok(!JSON.stringify(cards).includes('example.org'))
})

test('new prompts have three required ideas, optional axes, and no material payload', async () => {
  const core = {...row, phenomenon:'核心规律：结果先稳定，余迹后消退。', contexts:'设计价值：让人辨认来路。',
    analysis:{visual:'素材观察',tech:'具体实现'}, tags:{tech:['库名']}}
  const expected = {id:row.id,date:row.date,category:row.category,question:row.question,
    value:'让人辨认来路。',principle:'结果先稳定，余迹后消退。'}
  assert.deepEqual(await readIdeas(config(),mock([core])),[expected])
  const full = {...core, phenomenon:core.phenomenon+'\n交互逻辑：输入改变方向。\n可变因素：余迹长度\n设计权衡：是否干扰读数？',
    contexts:core.contexts+'\n创意延伸：能否表现阅读进度？'}
  assert.deepEqual(await readIdeas(config(),mock([full])),[{...expected, interaction:'输入改变方向。',
    variables:'余迹长度',tradeoff:'是否干扰读数？',extension:'能否表现阅读进度？'}])
  const expanded = {...full, contexts:full.contexts+'\n需求与矛盾：兼顾定位和回看。',
    phenomenon:full.phenomenon+'\n关键关系：落点提供方向参照。\n视觉语言：疏密对比引导视线。'}
  assert.deepEqual(await readIdeas(config(),mock([expanded])),[{...expected, interaction:'输入改变方向。',
    variables:'余迹长度',tradeoff:'是否干扰读数？',extension:'能否表现阅读进度？',
    tension:'兼顾定位和回看。',relation:'落点提供方向参照。',visualLanguage:'疏密对比引导视线。'}])
  for(const invalid of [{contexts:''},{contexts:'缺少设计价值'},{question:''},{phenomenon:'交互逻辑：松手'},
    {contexts:expanded.contexts+'\n需求与矛盾：重复'},{contexts:core.contexts+'\n视觉语言：位置不符'},
    {phenomenon:core.phenomenon+'\n视觉语言：https://example.org'},
    {phenomenon:full.phenomenon+'\n技术线索：具体实现'},{contexts:full.contexts+'\n设计价值：重复'},
    {contexts:'设计价值：识别落点。技术线索：不应出现'},
    {question:'见 https://example.org'},{phenomenon:'技术线索：不应成为历史正文'}]){
    assert.deepEqual(await readIdeas(config(),mock([{...core,...invalid}])),[])
  }
})

test('random sampling fetches only unique selected IDs after filtering', async () => {
  const second = {...row, id: '2026-12-31-02'}
  const calls = []
  const cards = await readIdeas(config('--date','2026-12-31','--random','3'), async href => {
    const params = new URL(href).searchParams
    assert.equal(params.get('date'), 'eq.2026-12-31')
    calls.push(params.get('select'))
    if (calls.length === 1) return Response.json([row, row, second, {...row, id: 'bad)'}].map(metadata))
    assert.match(params.get('id'), /^in\.\(.+\)$/)
    assert.deepEqual(params.get('id').slice(4,-1).split(',').sort(), [row.id, second.id])
    return Response.json([row, second])
  })
  assert.deepEqual(calls, ['id,date,category','id,date,category,question,phenomenon,contexts'])
  assert.deepEqual(cards.map(c => c.id).sort(), [row.id, second.id])
})

test('random sampling only requests the chosen card and stops if none match', async () => {
  let calls = 0
  const other = '2026-12-31-02'
  const cards = await readIdeas(config('--random','1'), async href => {
    const params = new URL(href).searchParams
    if (++calls === 1) return Response.json([metadata(row), metadata({...row, id: other})])
    const id = params.get('id').slice(4,-1)
    assert.ok([row.id, other].includes(id))
    return Response.json([{...row, id}])
  })
  assert.equal(cards.length, 1)
  assert.equal(calls, 2)
  assert.deepEqual(await readIdeas(config('--random','1'), async () => {
    calls++
    return Response.json([])
  }), [])
  assert.equal(calls, 3)
})

test('empty results and service failures do not block creation or trigger retries', async () => {
  assert.deepEqual(await run(author, mock([])), {output: '[]'})
  for (const fail of [() => {throw new Error('offline')}, () => new Response('', {status: 403}),
    () => new Response('invalid JSON'), () => Response.json({error: 'bad shape'})]) {
    let calls = 0
    const result = await run(author, () => { calls++; return fail() })
    assert.equal(calls, 1)
    assert.equal(result.output, '[]')
    assert.match(result.warning, /跳过/)
  }
})

test('network diagnostics distinguish local denial, DNS, timeouts and connectivity without retrying', async () => {
  const socket = code => Object.assign(new Error('private-host'), {code})
  for (const [cause, kind, code] of [
    [socket('EACCES'), 'PERMISSION', 'EACCES'],
    [new AggregateError([socket('EPERM')]), 'PERMISSION', 'EPERM'],
    [socket('ERR_ACCESS_DENIED'), 'PERMISSION', 'ERR_ACCESS_DENIED'],
    [socket('ENOTFOUND'), 'DNS', 'ENOTFOUND'],
    [socket('EAI_AGAIN'), 'DNS', 'EAI_AGAIN'],
    [new DOMException('deadline', 'TimeoutError'), 'TIMEOUT', 'TimeoutError'],
    [socket('UND_ERR_CONNECT_TIMEOUT'), 'TIMEOUT', 'UND_ERR_CONNECT_TIMEOUT'],
    [socket('ECONNRESET'), 'NETWORK', 'ECONNRESET'],
    [socket('CERT_HAS_EXPIRED'), 'TLS', 'CERT_HAS_EXPIRED'],
    [socket('sb_secret_do_not_log'), 'UNKNOWN', 'READ_FAILED']
  ]) {
    let calls = 0
    const result = await run(['--author', 'dot'], () => {
      calls++
      throw new TypeError('fetch failed https://private-host/?key=hidden', {cause})
    })
    assert.equal(calls, 1)
    assert.equal(result.output, '[]')
    assert.ok(result.warning.includes(`[stage=metadata kind=${kind} code=${code}]`))
    assert.equal(result.warning.includes('获准'), kind === 'PERMISSION' || kind === 'DNS')
    assert.doesNotMatch(result.warning, /private-host|https:|hidden|sb_secret|fetch failed/)
  }
})

test('HTTP authorization and service failures never suggest escalating local network permissions', async () => {
  for (const status of [401, 403, 429, 500, 503]) {
    const result = await run(author, () => new Response('private body', {status}))
    const kind = status === 401 || status === 403 ? 'API_AUTH' : 'HTTP'
    assert.equal(result.output, '[]')
    assert.ok(result.warning.includes(`[stage=metadata kind=${kind} code=HTTP_${status}]`))
    assert.match(result.warning, /不重试/)
    assert.doesNotMatch(result.warning, /获准|private body/)
  }
})

test('abstract fetch failure reports its own stage and returns no partial data', async () => {
  // Pick the owner for the actual execution date used by run(), independent of the fixture clock.
  const date = '2020-01-01', id = date + '-01'
  const args = ['--author', ownerOf(options(author).today, id)]
  for (const [fail, expected] of [
    [() => new Response('{"private":'), 'RESPONSE code=INVALID_JSON'],
    [() => Response.json({private: 1}), 'RESPONSE code=INVALID_SHAPE'],
    [() => new Response('', {status: 503}), 'HTTP code=HTTP_503'],
    [() => {throw new DOMException('private', 'TimeoutError')}, 'TIMEOUT code=TimeoutError'],
    [() => {throw Object.assign(new Error('private'), {code: 'EPERM'})}, 'PERMISSION code=EPERM']
  ]) {
    let calls = 0
    const result = await run(args, () => ++calls === 1 ? Response.json([{id, date, category: row.category}]) : fail())
    assert.equal(calls, 2)
    assert.equal(result.output, '[]')
    assert.ok(result.warning.includes(`[stage=abstract kind=${expected}]`))
    assert.doesNotMatch(result.warning, /private|2020-01-01|sb_publishable_/)
  }
})

const archive = Array.from({length: 30}, (_, i) => {
  const date = new Date(now - (i + 1) * 86400000).toISOString().slice(0,10)
  return {...row, id: date + '-01', date}
})

// Return all metadata, even off-filter rows, to test client-side filtering.
function service(data) {
  return async href => {
    const p = new URL(href).searchParams
    if (p.get('select') === 'id,date,category') return Response.json(data.map(metadata))
    const selected = p.get('id').slice(4, -1).split(',')
    return Response.json(data.filter(r => selected.includes(r.id)))
  }
}

async function draw(name, data, when = now, ...args) {
  const query = options(['--author', name, ...args], when)
  const result = await readIdeas(query, service(data))
  const ids = result.map(r => r.id)
  assert.equal(ids.length, new Set(ids).size)
  assert.ok(ids.length <= query.count)
  return ids
}

const types = ['创意交互','视觉特效','微动效','动态排版','新技术']
function pool(date, size, categories = types) {
  const data = []
  for (let n = 1; n <= 99 && data.length < size; n++) {
    const id = date + '-' + String(n).padStart(2, '0')
    if (ownerOf(config().today, id) === 'muse') {
      data.push({...row, date, id, category: categories[data.length % categories.length]})
    }
  }
  assert.equal(data.length, size)
  return data
}

const recent = pool('2026-12-26', 20) // seventh Beijing calendar day, inclusive
const older = pool('2026-12-25', 20)
const mixed = [...recent, ...older]

test('default covers all categories and balances periods regardless of random ties', async () => {
  for (const rng of [0, 0.25, 0.6, 0.999]) {
    const cards = await readIdeas(config(), service(mixed), () => rng)
    assert.equal(new Set(cards.map(c => c.id)).size, 8)
    assert.deepEqual(new Set(cards.map(c => c.category)), new Set(types))
    assert.equal(cards.filter(c => c.date === '2026-12-26').length, 4)
    const counts = types.map(t => cards.filter(c => c.category === t).length)
    assert.ok(Math.max(...counts) <= 2)
  }
})

test('coverage wins over date preferences, even for rare and missing categories', async () => {
  const rare = older.slice(0, 2)
  const many = pool('2026-12-31', 22, ['微动效'])
  const cards = await readIdeas(config(), service([...many, ...rare]))
  assert.equal(cards.length, 8)
  assert.deepEqual(new Set(cards.map(c => c.category)), new Set(types.slice(0, 3)))
  const few = await readIdeas(config('--limit','3'), service(mixed))
  assert.equal(new Set(few.map(c => c.category)).size, 3)
  const one = await readIdeas(config('--limit','12'), service(many))
  assert.equal(one.length, 12)
  assert.ok(one.every(c => c.category === '微动效'))
})

test('dates and categories remain strict and an absent period never blocks filling', async () => {
  for (const source of [recent, older]) {
    const cards = await readIdeas(config('--random','12'), service(source))
    assert.equal(cards.length, 12)
    assert.ok(cards.every(c => c.date === source[0].date))
  }
  const selected = await readIdeas(config('--days','7','--category','微动效'), service(mixed))
  assert.equal(selected.length, 4)
  assert.ok(selected.every(c => c.category === '微动效' && c.date === '2026-12-26'))
})

test('supplement excludes the entire first batch before requesting any text', async () => {
  const first = await draw('muse', mixed)
  const extra = config('--exclude', first.join(','))
  assert.equal(extra.count, 4)
  const second = await readIdeas(extra, async href => {
    const selected = new URL(href).searchParams.get('id')
    if (selected) assert.ok(first.every(id => !selected.includes(id)))
    return service(mixed)(href)
  })
  assert.equal(new Set([...first, ...second.map(c => c.id)]).size, 12)
  const only = mixed.slice(0, 3)
  const excluded = only.map(c => c.id).join(',')
  const empty = await readIdeas(config('--exclude', excluded), async href => {
    assert.equal(new URL(href).searchParams.get('select'), 'id,date,category')
    return service(only)(href)
  })
  assert.deepEqual(empty, [])
})

test('invalid exclusions and excessive supplemental requests fail before fetching', async () => {
  const ten = mixed.slice(0, 10).map(c => c.id).join(',')
  assert.equal(config('--exclude', ten).count, 2)
  assert.throws(() => config('--exclude', ten, '--limit', '3'))
  assert.throws(() => config('--exclude', row.id, '--random', '5'))
  const futureId = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10) + '-01'
  for (const ids of ['', 'nope', '2026-02-29-03', futureId, row.id + ',',
    row.id + ',' + row.id, mixed.slice(0, 12).map(c => c.id).join(',')]) {
    await assert.rejects(run([...author, '--exclude', ids], () => assert.fail('unexpected fetch')))
  }
})

test('every ID belongs to exactly one author, even with one card and different filters', async () => {
  for (const card of archive) {
    const dot = await draw('dot', [card], now, '--date', card.date)
    const muse = await draw('muse', [card], now, '--category', card.category)
    assert.deepEqual([...dot, ...muse], [card.id])
  }
})

test('100 same-day rounds stay disjoint across insertions, order, duplicates and filters', async () => {
  const dot = new Set(), muse = new Set()
  const updated = [{...row, date: '2027-01-01', id: '2027-01-01-01'}, ...archive, ...archive].reverse()
  for (let i = 0; i < 100; i++) {
    const a = await draw('dot', archive, new Date(now.getTime() + i * 60000))
    const b = await draw('muse', updated, now, '--days','31','--limit','2')
    assert.equal(a.length, 8)
    assert.equal(b.length, 2)
    a.forEach(id => dot.add(id))
    b.forEach(id => muse.add(id))
  }
  assert.equal(dot.intersection(muse).size, 0)
})

test('the execution day changes at Beijing midnight even for the same historical query', async () => {
  const before = new Date(now - 1)
  const args = ['--date', row.date]
  assert.deepEqual(await draw('dot', [row], before, ...args), [row.id])
  assert.deepEqual(await draw('dot', [row], now, ...args), [])
  assert.deepEqual(await draw('muse', [row], now, ...args), [row.id])
})

test('unexpected rows from the other pool are excluded from the final response', async () => {
  const foreign = archive.find(r => ownerOf(config().today, r.id) === 'dot')
  let calls = 0
  const cards = await readIdeas(config(), async href => {
    if (++calls === 1) return Response.json([row, foreign])
    assert.equal(new URL(href).searchParams.get('id'), 'in.(' + row.id + ')')
    return Response.json([foreign, row])
  })
  assert.deepEqual(cards.map(c => c.id), [row.id])
})
