import {createRoot} from "react-dom/client"
import {CausticTide,type CausticTideProps} from "./CausticTide"
const mount=document.getElementById("demo")!,root=createRoot(mount)
let revision=0
const initial:CausticTideProps={quiet:"left",motion:"flow"}
root.render(<CausticTide key={revision} {...initial}/>)
mount.addEventListener("md-preview",event=>{
 const e=event as CustomEvent<CausticTideProps>&{replay?:boolean}
 if(e.replay)revision++
 root.render(<CausticTide key={revision} {...initial} {...e.detail}/>)
})
