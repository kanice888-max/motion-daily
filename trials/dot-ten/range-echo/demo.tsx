import {RangeEcho} from "./RangeEcho"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[{"values": [24, 37, 29, 56, 44, 66, 48, 60, 65, 54, 73, 68, 83, 69, 91, 76], "defaultValue": [10, 14]}, {"values": [20, 18, 24, 30, 12, 28, 34, 40, 45, 50, 54, 69], "defaultValue": [7, 10], "unit": "k"}] as Parameters<typeof RangeEcho>[0][]
mountExamples(RangeEcho,examples)
