import {createRoot} from "react-dom/client"
import {FoldPath,type PathItem} from "./FoldPath"
const items:PathItem[]=[{id:"home",label:"Workspace"},{id:"studio",label:"Studio"},{id:"library",label:"Design library"},{id:"foundations",label:"Foundations"},{id:"type",label:"Typography"},{id:"scale",label:"Type scale"}]
createRoot(document.getElementById("demo")!).render(<FoldPath items={items} maxVisible={5}/>)
