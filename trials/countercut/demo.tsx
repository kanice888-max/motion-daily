import {Countercut,type CountercutProps} from "./Countercut"
import {createRoot} from "react-dom/client"
const mount=document.getElementById("demo")!,root=createRoot(mount)
const initial={value:2486,precision:0,duration:420,locale:"en-US"}
let revision=0
function draw(props:CountercutProps){root.render(<div style={{fontFamily:"Arial,Helvetica,sans-serif",fontWeight:800,letterSpacing:"-.045em",fontSize:"clamp(40px,14vw,112px)",width:"100%",textAlign:"center",padding:"18px 0"}}><Countercut key={revision} {...props}/></div>)}
draw(initial)
mount.addEventListener("md-preview",e=>{const ev=e as CustomEvent<CountercutProps>&{replay?:boolean};if(ev.replay)revision++;draw({...initial,...ev.detail})})
