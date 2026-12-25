import {useState} from "react"
import {createRoot} from "react-dom/client"
import {MosaicDive} from "./MosaicDive"
import {assets,budget} from "./data"
import "./showcase.css"
function Demo(){const [alt,setAlt]=useState(false);return <div style={{width:"100%",display:"grid",justifyItems:"center",gap:12}}><div className="md-mosaic-showcase"><MosaicDive key={String(alt)} data={alt?budget:assets} unit={alt?"千元":"MB"}/></div><button className="md-mosaic-example" type="button" onClick={()=>setAlt(a=>!a)}>切换示例</button></div>}
createRoot(document.getElementById("demo")!).render(<Demo/>)
