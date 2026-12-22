import {Crest} from "./Crest"
import {mountExamples} from "../../shared/reuse"
const examples=[{"label": "Intensity", "defaultValue": 64}, {"label": "Audio mix", "defaultValue": 32}] as Parameters<typeof Crest>[0][]
mountExamples(Crest,examples)
