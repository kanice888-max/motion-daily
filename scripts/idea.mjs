// Same wire format in Motion Radar and Motion Daily. Each repo works independently.
const mechanism = {核心规律:'principle', 关键关系:'relation', 视觉语言:'visualLanguage',
  交互逻辑:'interaction', 可变因素:'variables', 设计权衡:'tradeoff'}
const meaning = {设计价值:'value', 需求与矛盾:'tension', 创意延伸:'extension'}
const legacy = {视觉特征:'visual', 运动规律:'motion', 交互逻辑:'interaction', 技术线索:'tech'}
const unsafe = /https?:|www\.|github\.com|[a-z]:[\\/]|<[^>]+>|每日发现|历史记录|sb_(?:secret|publishable)_|Bearer |(?:source|demo|code|image|video)_url/i

function lines(text, labels) {
  const result = {}
  for (const line of text.trim().split(/\r?\n/)) {
    const m = line.trim().match(/^([^:：]+)[:：](.+)$/)
    if (!m || !Object.hasOwn(labels, m[1]) || !m[2].trim()) return
    const key = labels[m[1]]
    if (Object.hasOwn(result, key)) return
    result[key] = m[2].trim()
  }
  return result
}

// Parse only the three abstract columns. Never pass through arbitrary row properties.
export function parseIdea({question, phenomenon, contexts}, {allowLegacy = true} = {}) {
  if (![question, phenomenon, contexts].every(s => typeof s === 'string' && s.trim() && !unsafe.test(s))) return
  question = question.trim()
  if (/[\r\n]/.test(question)) return
  const what = lines(phenomenon, mechanism)
  const why = lines(contexts, meaning)
  if (what?.principle && why?.value) {
    if ([question, phenomenon, contexts].some(s => /(?:技术线索|具体实现|原作链接|源码地址)\s*[:：]/.test(s))) return
    if (!allowLegacy && (!phenomenon.startsWith('核心规律：') || !contexts.startsWith('设计价值：'))) return
    return {question, ...why, ...what}
  }
  if (!allowLegacy || /[\r\n]|^(设计价值|需求与矛盾|创意延伸)\s*[:：]/.test(contexts.trim())) return
  const old = lines(phenomenon, legacy)
  // Old interaction lines often describe demo buttons. Keep those and tech in materials only.
  const plain = phenomenon.trim()
  const principle = old?.visual ? [old.visual, old.motion].filter(Boolean).join(' ')
    : !/[\r\n]|^[^:：]{1,20}[:：]/.test(plain) ? plain : ''
  if (principle) return {question, principle, extension: contexts.trim()}
}
