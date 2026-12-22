import {FrameShift} from "./FrameShift"
import {defineWidget} from "../../components/shared/reuse"
defineWidget("md-frame-shift",FrameShift,{"onChange": "frame-change", "onFocusChange": "frame-focus"},e=>({...(e.hasAttribute("ratio")?{initialRatio:({ "16:9":"16:9","1:1":"1:1","4:5":"4:5"} as const)[e.getAttribute("ratio") as "16:9"]??"16:9"}:{})}),(key,value)=>key==="onChange"?{ratio:value}:{value})
