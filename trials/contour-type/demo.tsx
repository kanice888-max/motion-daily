import {createRoot} from "react-dom/client"
import {ContourType,type ContourTypeProps} from "./ContourType"

const mount=document.getElementById("demo")!
mount.style.setProperty("--ct-ink","color-mix(in srgb, var(--site-ink, #18191d) 60%, #c64f36)")
const root=createRoot(mount)
const initial:ContourTypeProps={text:"Language has a shape. Let the empty space move and the words will find their own way. A line can turn, open and return to the breath that started it.",bend:88,duration:360}
let revision=0
root.render(<ContourType {...initial}/>)
mount.addEventListener("md-preview",event=>{
 const e=event as CustomEvent<ContourTypeProps>&{replay?:boolean}
 if(e.replay)revision++
 root.render(<ContourType key={revision} {...initial} {...e.detail}/>)
})
