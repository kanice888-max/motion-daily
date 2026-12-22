import {Crest} from "./Crest"
import {defineWidget} from "../../shared/reuse"
defineWidget("md-crest",Crest,{"onChange": "crest-change"},e=>({...(e.hasAttribute("label")?{label:e.getAttribute("label")!}:{}),...(e.hasAttribute("value")?{defaultValue:Number(e.getAttribute("value"))}:{})}),(key,value)=>value)
