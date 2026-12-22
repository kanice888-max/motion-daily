import {createRoot} from "react-dom/client"
import {TuckCard} from "./TuckCard"
const element = document.getElementById("demo")
if(element) createRoot(element).render(<TuckCard/>)
