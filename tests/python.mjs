// python -m pip install -r tests/requirements.txt
// npm run test:python [-- script.py ...] after building dist/.
import { spawn } from "node:child_process"
import { once } from "node:events"
import { preview } from "vite"
import { chromium } from "playwright"
import browser from "./browser.cjs"

const [script = "collections-smoke.py", ...args] = process.argv.slice(2)
if (!/^[\w-]+\.py$/.test(script)) throw Error("Expected a Python filename from tests/")
const python = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3")
const bin = browser.browserPath() || chromium.executablePath()
const withUrl = new Set([
  "collections-smoke.py", "site-smoke.py", "design-002-005.py", "design-container-smoke.py",
  "dot-polish-smoke.py", "dot-ten-smoke.py", "dot-trials-review.py", "dual-track-smoke.py",
  "reusable-catalog-smoke.py", "reusable-gestures.py", "spine-fisheye-review.py",
  "trial-review.py", "trial-touch.py"
])
const server = await preview({preview:{host:"127.0.0.1", port:0}})
try {
  const base = server.resolvedUrls.local[0]
  if (withUrl.has(script)) args.unshift(base)
  const child = spawn(python, ["-B", "-X", "utf8", "tests/" + script, ...args], {
    stdio:"inherit",
    env:{...process.env, CHROMIUM_BIN:bin, CHROMIUM:bin, MOTION_BASE:base}
  })
  const [status] = await once(child, "close")
  process.exitCode = status ?? 1
} finally {
  await server.close()
}
