// Read-only stdio interface to the built catalog. No network or filesystem writes.
import { createInterface } from "node:readline"
import { readFile } from "node:fs/promises"

const tool=(name,description,key)=>({
  name,description,annotations:{readOnlyHint:true,openWorldHint:false},
  inputSchema:{type:"object",properties:{[key]:{type:"string"}},required:[key],additionalProperties:false}
})
const tools=[
  tool("search_components","Find Motion Daily components and trials by title, tag, category, effect or author.","query"),
  tool("get_component","Get the React and HTML usage, source directory, preview path, options and README for an exact slug.","slug")
]
const content=(value,isError=false)=>({content:[{type:"text",text:typeof value==="string"?value:JSON.stringify(value)}],isError})
const versions=["2025-11-25","2025-06-18","2025-03-26","2024-11-05"]

async function call({name,arguments:args}) {
  const spec=tools.find(t=>t.name===name)
  if(!spec || !args || Object.keys(args).length!==1 || typeof args[spec.inputSchema.required[0]]!=="string")
    return content("Expected search_components(query) or get_component(slug).",true)
  const entries=JSON.parse(await readFile(new URL("dist/components.json",import.meta.url),"utf8"))
  if(name==="search_components"){
    const words=args.query.trim().toLowerCase().split(/\s+/)
    return content(entries.filter(c=>{
      const text=[c.titleZh,c.title,c.slug,c.author,c.category,c.description,...(c.tags??[])].join(" ").toLowerCase()
      return words.every(w=>text.includes(w))
    }).map(({slug,title,titleZh,author,trial,description})=>({slug,title,titleZh,author,trial,description})))
  }
  const item=entries.find(c=>c.slug===args.slug)
  if(!item) return content("Unknown component slug.",true)
  if(!/^(components|trials)(\/[a-z0-9-]+)+$/.test(item.source))return content("Invalid source directory.",true)
  const readme=await readFile(new URL(item.source+"/README.md",import.meta.url),"utf8")
  return content({...item,html:'<link rel="stylesheet" href="./embed.css">\n<script defer src="./embed.js"></script>\n'+item.element,readme})
}

const send=(id,body)=>process.stdout.write(JSON.stringify({jsonrpc:"2.0",id,...body})+"\n")
for await (const line of createInterface({input:process.stdin,crlfDelay:Infinity})){
  let msg
  try{msg=JSON.parse(line)}catch{send(null,{error:{code:-32700,message:"Parse error"}});continue}
  if(msg?.jsonrpc!=="2.0"||typeof msg.method!=="string"){
    send(null,{error:{code:-32600,message:"Invalid request"}});continue
  }
  if(msg.id===undefined) continue
  const {id,method,params={}}=msg
  try{
    switch(method){
      case "initialize":
        send(id,{result:{protocolVersion:versions.includes(params?.protocolVersion)?params.protocolVersion:versions[0],
          capabilities:{tools:{}},serverInfo:{name:"motion-daily",version:"1.0.0"}}});break
      case "ping":send(id,{result:{}});break
      case "tools/list":send(id,{result:{tools}});break
      case "tools/call":send(id,{result:await call(params??{})});break
      default:send(id,{error:{code:-32601,message:"Method not found"}})
    }
  }catch{send(id,{error:{code:-32603,message:"Cannot read the component index or README. Run npm run build in motion-daily."}})}
}
