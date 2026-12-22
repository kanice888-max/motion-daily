import {createRoot} from "react-dom/client"
import {GearDial} from "./GearDial"
const element = document.getElementById("demo")
if (element) createRoot(element).render(<GearDial label="亮度" unit="%" defaultValue={42} />)
