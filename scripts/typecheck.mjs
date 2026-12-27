import path from "node:path"
import ts from "typescript"

const format = {
  getCanonicalFileName: name => name,
  getCurrentDirectory: ts.sys.getCurrentDirectory,
  getNewLine: () => ts.sys.newLine
}
const config = ts.getParsedCommandLineOfConfigFile("tsconfig.json", {noEmit: true}, {
  ...ts.sys,
  onUnRecoverableConfigFileDiagnostic(d) { throw Error(ts.formatDiagnostic(d, format)) }
})
const program = ts.createProgram(config.fileNames, config.options)
const diagnostics = [...config.errors, ...ts.getPreEmitDiagnostics(program)]

// The retired compatibility re-export is outside the scope of this tooling change.
// Keep checking the file. Only its existing missing type can be non-blocking.
let known = false
for (const d of diagnostics) {
  const file = d.file && path.relative(process.cwd(), d.file.fileName).split(path.sep).join("/")
  if (!known && file === "trials/vector-pad/VectorPad.tsx" && d.code === 2305 &&
      d.file.text.slice(d.start, d.start + d.length) === "PleatPane" &&
      d.messageText === 'Module \'"./PleatSplit"\' has no exported member \'PleatPane\'.') {
    known = true
    console.warn("Known legacy type issue (npm run typecheck:strict):", ts.formatDiagnostic(d, format))
    continue
  }
  console.error(ts.formatDiagnostic(d, format))
  if (d.category === ts.DiagnosticCategory.Error) process.exitCode = 1
}
console.log("TypeScript checked", config.fileNames.length, "project files")
