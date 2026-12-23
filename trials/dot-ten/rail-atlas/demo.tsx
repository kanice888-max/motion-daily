import {RailAtlas} from "./RailAtlas"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[
  {
    "items": [
      {
        "id": "01",
        "name": "Harbor",
        "src": "harbor.webp",
        "tone": "#184244"
      },
      {
        "id": "02",
        "name": "Terrace",
        "src": "terrace.webp",
        "tone": "#926849"
      },
      {
        "id": "03",
        "name": "Citrus",
        "src": "citrus.webp",
        "tone": "#80492f"
      },
      {
        "id": "04",
        "name": "Sail",
        "src": "sail.webp",
        "tone": "#865044"
      }
    ],
    "defaultValue": 1
  },
  {
    "items": [
      {
        "name": "Orders",
        "id": "01"
      },
      {
        "name": "Stock",
        "id": "02"
      },
      {
        "name": "Returns",
        "id": "03"
      }
    ],
    "defaultValue": 0
  }
] as Parameters<typeof RailAtlas>[0][]
const base=document.getElementById("demo")!.dataset.photoBase!
for(const item of examples[0].items)if(item.src)item.src=base+item.src
mountExamples(RailAtlas,examples)
