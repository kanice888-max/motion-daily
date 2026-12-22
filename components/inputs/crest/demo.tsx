import { createRoot } from "react-dom/client"
import { Crest } from "./Crest"

function Demo() {
  return <Crest label="Intensity" defaultValue={64} />
}
createRoot(document.getElementById("demo")!).render(<Demo />)
