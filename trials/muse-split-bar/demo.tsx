import {createRoot} from "react-dom/client"
import {SplitBar} from "./SplitBar"
const element = document.getElementById("demo")
if (element) createRoot(element).render(<SplitBar defaultAmounts={[170, 110, 80]} />)
