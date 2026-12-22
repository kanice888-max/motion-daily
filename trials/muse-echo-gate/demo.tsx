import {createRoot} from "react-dom/client"
import {EchoGate} from "./EchoGate"
const element = document.getElementById("demo")
if (element) createRoot(element).render(<EchoGate />)
