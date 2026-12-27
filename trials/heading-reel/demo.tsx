import {createRoot} from "react-dom/client"
import {HeadingReel} from "./HeadingReel"
createRoot(document.getElementById("demo")!).render(<HeadingReel label="View heading" defaultValue={68}/>)
