import {useState} from "react"
import {createRoot} from "react-dom/client"
import {ZipperRange,type ZipperRangeProps} from "./ZipperRange"
import "./showcase.css"
const configs:ZipperRangeProps[]=[{label:"Clip range",min:0,max:120,step:1,defaultValue:[32,86],unit:"s"},{label:"价格范围",min:0,max:800,step:10,defaultValue:[180,550],unit:"元"}]
function Demo(){const [n,setN]=useState(0);return <div style={{width:"100%",display:"grid",gap:12,justifyItems:"center"}}><div className="zr-showcase"><ZipperRange key={n} {...configs[n]}/></div><button type="button" onClick={()=>setN(v=>1-v)} style={{background:"none",border:"1px solid var(--site-line,#999)",color:"var(--site-ink,#26332d)",borderRadius:20,padding:"8px 14px",cursor:"pointer"}}>切换示例</button></div>}
createRoot(document.getElementById("demo")!).render(<Demo/>)
