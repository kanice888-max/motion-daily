import { readFileSync } from "node:fs"
import { elementTag } from "../scripts/catalog.mjs"
import browserTools from "./browser.cjs"

// Each bundle must register its own public tag, even if loaded before any markup.
const index = JSON.parse(readFileSync("dist/components.json", "utf8"))
const browser = await browserTools.launch()
try {
  const page = await browser.newPage()
  const errors = []
  page.on("pageerror", error => errors.push(error.message))
  for (const row of index) {
    try {
      // Use a fresh registry. A previous bundle must never mask a missing definition.
      await page.goto("about:blank")
      const tag = elementTag(row)
      await page.addScriptTag({path: "dist/" + row.path + "embed.js"})
      if (!await page.evaluate(name => !!customElements.get(name), tag)) errors.push("missing " + tag)
    } catch (error) {
      errors.push(error.message)
    }
    if (errors.length) {
      console.error(row.slug, errors.splice(0))
      process.exitCode = 1
    }
  }
  if (!process.exitCode) console.log("PASS element registrations:", index.length)
} finally {
  await browser.close()
}
