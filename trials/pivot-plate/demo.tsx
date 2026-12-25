import {createRoot} from "react-dom/client"
import {PivotPlate} from "./PivotPlate"
createRoot(document.getElementById("demo")!).render(<PivotPlate frontTitle="Bonjour." frontDetail="法语 · 常用问候" backTitle="你好。" backDetail="日常见面时的问候语"/>)
