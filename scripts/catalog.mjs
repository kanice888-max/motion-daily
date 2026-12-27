// Both the build and the browser checks use the public HTML example as the contract.
export function elementTag({slug, element}) {
  const tag = element?.match(/<(md-[a-z0-9-]+)(?=[\s/>])/i)?.[1]
  if (!tag || tag !== tag.toLowerCase()) throw Error(slug + ": missing lowercase md-* element")
  return tag
}

export function validateCatalog(entries) {
  const slugs = new Set()
  const tags = new Map()
  const reserved = new Set(["dot", "muse", "trials", "docs"])
  for (const entry of entries) {
    const {slug, playground} = entry
    if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug) || reserved.has(slug))
      throw Error("Invalid or reserved slug: " + slug)
    if (slugs.has(slug)) throw Error("Duplicate slug: " + slug)
    slugs.add(slug)
    const tag = elementTag(entry)
    if (tags.has(tag)) throw Error("Duplicate element " + tag + ": " + tags.get(tag) + ", " + slug)
    tags.set(tag, slug)
    if (!playground) continue
    if (playground.tag !== tag) throw Error(slug + ": playground.tag must match " + tag)
    validateParameters(slug, playground)
  }
}

function validateParameters(slug, {fields, presets = {}}) {
  const fail = reason => { throw Error(slug + ": " + reason) }
  const record = v => v !== null && typeof v === "object" && !Array.isArray(v)
  if (!Array.isArray(fields) || !record(presets)) fail("invalid fields or presets")
  const byKey = new Map()
  for (const f of fields) {
    if (!record(f) || typeof f.key !== "string" || !/^\w+$/.test(f.key)) fail("invalid field key")
    if (byKey.has(f.key)) fail("duplicate field " + f.key)
    byKey.set(f.key, f)
    if (f.type === "range" && (![f.min, f.max, f.step].every(Number.isFinite) ||
        f.min >= f.max || f.step <= 0)) fail("invalid range " + f.key)
    if (f.type === "select" && !record(f.options)) fail("invalid options " + f.key)
    if (f.type === "text" && (!Number.isInteger(f.max) || f.max < 1)) fail("invalid max " + f.key)
  }
  function check(key, value, origin) {
    const f = byKey.get(key)
    if (!f) fail(origin + ": unknown field " + key)
    if (f.type === "select" && typeof value === "string" && Object.hasOwn(f.options, value)) return
    if (f.type === "text" && typeof value === "string" && value.length <= f.max) return
    if (f.type === "range" && Number.isFinite(value) && value >= f.min && value <= f.max) {
      const steps = (value - f.min) / f.step
      if (Math.abs(steps - Math.round(steps)) > 1e-7)
        console.warn(slug + ": " + origin + "." + key + " (" + value + ") is between slider steps")
      return
    }
    fail(origin + ": invalid value for " + key)
  }
  for (const f of fields) check(f.key, f.default, "default")
  for (const [name, values] of Object.entries(presets)) {
    if (!record(values)) fail("invalid preset " + name)
    for (const [key, value] of Object.entries(values)) check(key, value, name)
  }
}
