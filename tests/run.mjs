import { spawnSync } from "node:child_process"
import { readdirSync } from "node:fs"

// Run every independent suite even if another reports a regression.
// Callers of individual suites can reuse an existing build.
const groups = {
  unit: readdirSync("tests").filter(name => name.endsWith(".test.mjs")).sort(),
  smoke: ["index.mjs", "landing-smoke.mjs", "mcp.cjs"],
  browser: ["registrations.mjs", "embed-regression.cjs"],
  interaction: ["dot-replacements.cjs", "playground.cjs", "icons.cjs", "photos.cjs"],
  motion: ["continuity.cjs"]
}
const requested = process.argv[2]
const selected = requested === "all" ? Object.keys(groups) :
  requested === "check" ? ["unit", "smoke"] : [requested]
const failed = []
let total = 0
for (const group of selected) {
  if (!groups[group]?.length) throw Error("Unknown or empty test group: " + group)
  for (const file of groups[group]) {
    total++
    console.log("\n---", group, file, "---")
    const args = group === "unit" ? ["--test"] : []
    const result = spawnSync(process.execPath, [...args, "tests/" + file], { stdio: "inherit" })
    if (result.error) console.error(result.error)
    if (result.status !== 0) failed.push(file)
  }
}
console.log("\nSuites passed:", total - failed.length, "/", total)
if (failed.length) {
  console.error("Failed:", failed.join(", "))
  process.exitCode = 1
}
