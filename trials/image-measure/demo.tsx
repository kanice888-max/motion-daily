import {createRoot} from "react-dom/client"
import {ImageMeasure} from "./ImageMeasure"
const mount=document.getElementById("demo")!,base=mount.dataset.photoBase??"../../assets/photos/"
createRoot(mount).render(<ImageMeasure src={base+"terrace.webp"} alt="阳光下的海边拱廊" defaultValue={[{x:.29,y:.30},{x:.72,y:.78}]}/>)
