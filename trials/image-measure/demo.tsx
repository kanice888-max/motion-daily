import {createRoot} from "react-dom/client"
import {ContrastProbe} from "./ContrastProbe"
const root=document.getElementById("demo")!,base=root.dataset.photoBase??"../../assets/photos/"
createRoot(root).render(<ContrastProbe src={base+"terrace.webp"} alt="海边拱廊" text="Aa" defaultValue={{x:.32,y:.35}}/>)
