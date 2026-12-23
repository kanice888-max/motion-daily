const {spawnSync}=require("node:child_process")
const assert=require("node:assert/strict")
const items=require("../dist/components.json")
const req=[
  ["initialize",{protocolVersion:"2025-11-25",capabilities:{},clientInfo:{name:"test",version:"1"}}],
  ["tools/list",{}],["tools/call",{name:"search_components",arguments:{query:"逐行"}}],
  ["tools/call",{name:"get_component",arguments:{slug:"../invalid"}}],
  ...items.map(row=>["tools/call",{name:"get_component",arguments:{slug:row.slug}}])
]
const input=req.map(([method,params],id)=>JSON.stringify({jsonrpc:"2.0",id,method,params})).join("\n")+"\n"
const child=spawnSync(process.execPath,["mcp.mjs"],{input,encoding:"utf8",maxBuffer:8*1024*1024})
assert.equal(child.status,0,child.stderr)
const replies=child.stdout.trim().split("\n").map(s=>JSON.parse(s).result)
assert.equal(replies[0].protocolVersion,"2025-11-25")
assert.equal(replies[1].tools.length,2)
assert(replies[2].content[0].text.includes("line-reveal"))
assert(replies[3].isError)
items.forEach((row,i)=>{
  const component=JSON.parse(replies[i+4].content[0].text)
  assert.equal(component.slug,row.slug)
  assert(component.readme&&component.react&&component.html.includes("embed.js"))
})
console.log("PASS local MCP",items.length,"components")
