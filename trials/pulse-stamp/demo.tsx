import {PulseStamp,type PulseStampProps} from "./PulseStamp"
import type {CSSProperties} from "react"
import {createRoot} from "react-dom/client"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
let revision=0
const initial={"label": "Publishing", "status": "working", "progress": 63} as PulseStampProps
root.render(<div style={{width:"100%",display:"flex",justifyContent:"center",padding:"25px 0","--md-fg":"var(--site-ink,#232723)","--md-surface":"var(--site-bg,#f5f5f0)"} as CSSProperties}><PulseStamp {...initial}/></div>)
mount.addEventListener("md-preview",event=>{const e=event as CustomEvent<PulseStampProps>&{replay?:boolean};if(e.replay)revision++;root.render(<div style={{width:"100%",display:"flex",justifyContent:"center",padding:"25px 0","--md-fg":"var(--site-ink,#232723)","--md-surface":"var(--site-bg,#f5f5f0)"} as CSSProperties}><PulseStamp key={revision} {...initial} {...e.detail}/></div>)})
