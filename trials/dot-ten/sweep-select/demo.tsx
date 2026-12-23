import {SweepSelect} from "./SweepSelect"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[{"items": ["Design", "Motion", "Brand", "Research", "Code", "Copy", "Photo", "Audio", "Video", "Type", "3D", "Data"], "defaultValue": [0, 2, 7]}, {"items": ["XS", "S", "M", "L", "XL", "XXL", "Red", "Blue", "Green"], "defaultValue": [1, 4]}] as Parameters<typeof SweepSelect>[0][]
mountExamples(SweepSelect,examples)
