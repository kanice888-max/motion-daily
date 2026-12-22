import {createRoot} from "react-dom/client"
import {BeadCount} from "./BeadCount"
const element = document.getElementById("demo")
if (element) createRoot(element).render(<BeadCount />)
