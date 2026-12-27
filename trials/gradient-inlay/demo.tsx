import {useEffect,useState} from "react"
import {createRoot} from "react-dom/client"
import {GradientInlay,type GradientInlayProps} from "./GradientInlay"
const initial="0|#152A46\n35|#3D86A0\n72|#FED5A4\n100|#DC5F53"
function Demo(){const [config,setConfig]=useState<GradientInlayProps>({stops:initial}),[edition,setEdition]=useState(0);useEffect(()=>{const node=document.getElementById("demo")!;const f=(e:Event)=>{const ev=e as CustomEvent<GradientInlayProps>&{replay?:boolean};setConfig(ev.detail);if(ev.replay)setEdition(x=>x+1)};node.addEventListener("md-preview",f);return()=>node.removeEventListener("md-preview",f)},[]);return <GradientInlay key={edition} {...config}/>}
createRoot(document.getElementById("demo")!).render(<Demo/>)
