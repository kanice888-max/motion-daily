import {createRoot} from "react-dom/client"
import {FocusBand} from "./FocusBand"
const root=document.getElementById("demo")!
const base=root.dataset.photoBase??"../assets/photos/"
createRoot(root).render(<FocusBand src={base+"surf.webp"} alt="青绿色海面与黄色冲浪板" defaultValue={47} band={24} blur={8}/>)
