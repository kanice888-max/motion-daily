import {createRoot} from "react-dom/client"
import {TuckCard} from "./TuckCard"
const element = document.getElementById("tuck-demo")
if(element) createRoot(element).render(<TuckCard/>)
