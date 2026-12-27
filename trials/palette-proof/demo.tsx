import {createRoot} from "react-dom/client"
import {PaletteProof} from "./PaletteProof"
const options=[{"id":"paper","name":"砂岩","background":"#E9DFCB","foreground":"#302F29","accent":"#BB5638"},{"id":"iris","name":"鸢尾","background":"#E9E5FC","foreground":"#29234C","accent":"#7159CE"},{"id":"pine","name":"松柏","background":"#25463B","foreground":"#F2F5D7","accent":"#BDE277"},{"id":"oxide","name":"陶釉","background":"#402C37","foreground":"#FBE7D9","accent":"#F99773"}]
createRoot(document.getElementById("demo")!).render(<PaletteProof options={options} defaultValue="paper"/>)
