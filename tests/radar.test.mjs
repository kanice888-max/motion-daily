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

test('default samples the archive by ID before requesting abstract fields only', async () => {
  let calls = 0
  assert.equal(config().count, 3)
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
      assert.equal(url.searchParams.get('select'), 'id')
      return Response.json([{id: row.id}])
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
  assert.throws(() => config('--limit','4'))
  assert.throws(() => config('--random','4'))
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
  for(const invalid of [{contexts:''},{contexts:'缺少设计价值'},{question:''},{phenomenon:'交互逻辑：松手'},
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
    if (calls.length === 1) return Response.json([{id: row.id}, {id: row.id}, {id: second.id}, {id: 'bad)'}])
    assert.match(params.get('id'), /^in\.\(.+\)$/)
    assert.deepEqual(params.get('id').slice(4,-1).split(',').sort(), [row.id, second.id])
    return Response.json([row, second])
  })
  assert.deepEqual(calls, ['id','id,date,category,question,phenomenon,contexts'])
  assert.deepEqual(cards.map(c => c.id).sort(), [row.id, second.id])
})

test('random sampling only requests the chosen card and stops if none match', async () => {
  let calls = 0
  const other = '2026-12-31-02'
  const cards = await readIdeas(config('--random','1'), async href => {
    const params = new URL(href).searchParams
    if (++calls === 1) return Response.json([{id: row.id}, {id: other}])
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

test('empty results and service failures do not block creation or retry', async () => {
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

const archive = Array.from({length: 30}, (_, i) => {
  const date = new Date(now - (i + 1) * 86400000).toISOString().slice(0,10)
  return {...row, id: date + '-01', date}
})

// Keep the fake service independent of the partition function.
async function draw(name, data, when = now, ...args) {
  const query = options(['--author', name, ...args], when)
  const result = await readIdeas(query, async href => {
    const p = new URL(href).searchParams
    if (p.get('select') === 'id') return Response.json(data.map(({id}) => ({id})))
    const selected = p.get('id').slice(4, -1).split(',')
    return Response.json(data.filter(r => selected.includes(r.id)))
  })
  const ids = result.map(r => r.id)
  assert.equal(ids.length, new Set(ids).size)
  assert.ok(ids.length <= query.count)
  return ids
}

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
    assert.equal(a.length, 3)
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
