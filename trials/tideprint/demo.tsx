import {createRoot} from "react-dom/client"
import {Tideprint,type TideprintProps} from "./Tideprint"
const mount=document.getElementById("demo")!
const root=createRoot(mount)
let previous="", revision=0
mount.addEventListener("md-preview",event=>{
  const props=(event as CustomEvent<TideprintProps>).detail
  const json=JSON.stringify(props)
  if(json===previous)revision++
  previous=json
  root.render(<Tideprint {...props} restartKey={revision}/>)
})
root.render(<Tideprint/>)
