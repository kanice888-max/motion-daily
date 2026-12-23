import {LatchSwitch,type LatchSwitchProps} from "./LatchSwitch"
import {mountExamples} from "../../components/shared/demo-shell"
const examples:LatchSwitchProps[]=[{"label": "Ambient lighting", "onLabel": "On", "offLabel": "Off"}, {"label": "加入作品收藏", "onLabel": "已收藏", "offLabel": "未收藏", "defaultValue": true}]
mountExamples(LatchSwitch,examples)
