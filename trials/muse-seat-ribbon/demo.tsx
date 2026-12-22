import {createRoot} from "react-dom/client"
import {SeatRibbon} from "./SeatRibbon"
const element = document.getElementById("demo")
if (element) createRoot(element).render(<SeatRibbon />)
