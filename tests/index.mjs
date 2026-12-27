import assert from "node:assert/strict"
import { readFileSync, statSync } from "node:fs"

const read = path => JSON.parse(readFileSync(path, "utf8"))
const index = read("dist/components.json")
const bySlug = new Map(index.map(row => [row.slug, row]))
assert.equal(bySlug.size, index.length, "duplicate entries in dist/components.json")
let count = 0
for (const trial of [false, true]) {
  for (const entry of read(trial ? "trials.json" : "catalog.json")) {
    const {slug} = entry
    const row = bySlug.get(slug)
    assert(row, "missing entry: " + slug)
    count++
    assert.equal(row.trial, trial, slug)
    assert.equal(row.author, entry.collection ?? "dot", slug)
    assert.equal(row.path, (trial ? "trials/" : "") + slug + "/", slug)
    for (const key of ["title", "titleZh", "track", "description", "tags", "react", "element", "playground"])
      assert.deepEqual(row[key], entry[key], slug + ": stale index field " + key)
    for (const file of ["README.md", "demo.tsx", "embed.tsx", ...(entry.playground?.files ?? [])])
      assert(statSync(row.source + "/" + file).isFile(), slug + ": missing source " + file)
    for (const file of ["index.html", "demo.html", "demo.js", "demo.css", "embed.js", "embed.css"])
      assert(statSync("dist/" + row.path + file).size > 0, slug + ": empty " + file)
  }
}
assert.equal(index.length, count, "stale entries in dist/components.json")
console.log("PASS index, sources and assets:", count)
