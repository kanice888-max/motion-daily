import {LatchSwitch,type LatchSwitchProps} from "./LatchSwitch"
import {mountExamples} from "../../components/shared/demo-shell"
const examples:LatchSwitchProps[]=[{label:"Ambient lighting",offLabel:"O",onLabel:"I"},{label:"收藏",offLabel:"O",onLabel:"I",defaultValue:true}]
mountExamples(LatchSwitch,examples)
