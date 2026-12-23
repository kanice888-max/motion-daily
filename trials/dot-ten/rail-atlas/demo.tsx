import {RailAtlas} from "./RailAtlas"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[{"items": [{"name": "Library", "id": "01", "tone": "#f7d38b"}, {"name": "Studio", "id": "02", "tone": "#f3a795"}, {"name": "Lab", "id": "03", "tone": "#bbc6ea"}, {"name": "Archive", "id": "04", "tone": "#c9d6a3"}], "defaultValue": 1}, {"items": [{"name": "Orders", "id": "01"}, {"name": "Stock", "id": "02"}, {"name": "Returns", "id": "03"}], "defaultValue": 0}] as Parameters<typeof RailAtlas>[0][]
mountExamples(RailAtlas,examples)
