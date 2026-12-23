import {OrbitOrder} from "./OrbitOrder"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[{"items": [{"id": "A", "label": "A"}, {"id": "B", "label": "B"}, {"id": "C", "label": "C"}, {"id": "D", "label": "D"}, {"id": "E", "label": "E"}, {"id": "F", "label": "F"}]}, {"items": [{"id": "0", "label": "开"}, {"id": "1", "label": "关"}, {"id": "2", "label": "调"}, {"id": "3", "label": "存"}]}] as Parameters<typeof OrbitOrder>[0][]
mountExamples(OrbitOrder,examples)
