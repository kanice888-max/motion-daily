import {useState} from "react"
import {createRoot} from "react-dom/client"
import {BalanceRail,type Allocation} from "./BalanceRail"
const marketing:Allocation[]=[{id:"search",label:"Search",minimum:10},{id:"social",label:"Social",minimum:8},{id:"content",label:"Content",minimum:10}]
const server:Allocation[]=[{id:"cpu",label:"Compute",minimum:8},{id:"storage",label:"Storage",minimum:8},{id:"network",label:"Network",minimum:4}]
function Demo(){const [mode,setMode]=useState(false),[vals,setVals]=useState([42,34,24]);return <div style={{width:"100%",display:"grid",gap:"16px",justifyItems:"center"}}><BalanceRail items={mode?server:marketing} label={mode?"Resource allocation":"Campaign budget"} value={vals} unit={mode?"GB":"%"} onChange={setVals}/><button type="button" style={{border:"1px solid #9d9d9d",background:"transparent",color:"inherit",borderRadius:"8px",padding:"8px 12px",font:"inherit"}} onClick={()=>{setMode(!mode);setVals(mode?[42,34,24]:[32,20,12])}}>{mode?"Marketing example":"Infrastructure example"}</button></div>}
createRoot(document.getElementById("demo")!).render(<Demo/>)
