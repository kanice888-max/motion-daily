const { chromium } = require("playwright")
const { existsSync } = require("node:fs")
const { join } = require("node:path")

// A caller-provided browser takes priority over the Windows desktop default.
function browserPath() {
  const explicit = process.env.CHROMIUM_BIN || process.env.CHROMIUM
  if (explicit) return explicit
  if (process.platform === "win32") {
    for (const key of ["ProgramFiles(x86)", "ProgramFiles", "LOCALAPPDATA"]) {
      if (!process.env[key]) continue
      const exe = join(process.env[key], "Microsoft", "Edge", "Application", "msedge.exe")
      if (existsSync(exe)) return exe
    }
  }
}

async function launch() {
  return chromium.launch({ executablePath: browserPath() })
}

module.exports = { launch, browserPath }
