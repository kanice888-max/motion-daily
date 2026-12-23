import {InkRegister,type InkRegisterProps} from "./InkRegister"
import {createRoot} from "react-dom/client"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
let revision=0
const initial={"text": "OFF\nREGISTER", "offset": 12, "align": "left"} as InkRegisterProps
root.render(<div style={{width:"100%",boxSizing:"border-box",padding:"34px 27px",background:"#eee5c9",color:"#203957",fontFamily:"Arial,Helvetica,sans-serif",fontWeight:900,fontSize:"clamp(32px,7vw,88px)",lineHeight:1.02,letterSpacing:"-.06em",overflow:"hidden"}}><InkRegister {...initial}/></div>)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<InkRegisterProps>&{replay?:boolean};if(e.replay)revision++;root.render(<div style={{width:"100%",boxSizing:"border-box",padding:"34px 27px",background:"#eee5c9",color:"#203957",fontFamily:"Arial,Helvetica,sans-serif",fontWeight:900,fontSize:"clamp(32px,7vw,88px)",lineHeight:1.02,letterSpacing:"-.06em",overflow:"hidden"}}><InkRegister key={revision} {...initial} {...e.detail}/></div>)})
