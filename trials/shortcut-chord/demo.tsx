import {createRoot} from "react-dom/client"
import {ShortcutChord} from "./ShortcutChord"
createRoot(document.getElementById("demo")!).render(<ShortcutChord defaultValue={{mods:["Ctrl","Shift"],key:"K"}}/>)
