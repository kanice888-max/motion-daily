import {VectorPad,type VectorPadProps} from "./VectorPad"
import {mountExamples} from "../../components/shared/demo-shell"
const examples:VectorPadProps[]=[{"label": "Light direction", "xLabel": "Horizontal", "yLabel": "Vertical", "defaultValue": {"x": 45, "y": 30}}, {"label": "音场平衡", "xLabel": "左右", "yLabel": "前后", "defaultValue": {"x": -60, "y": 25}}]
mountExamples(VectorPad,examples)
