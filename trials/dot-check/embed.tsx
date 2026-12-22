import {TuckCard} from "./TuckCard"
import {defineWidget} from "../../components/shared/reuse"
defineWidget("md-tuck-card",TuckCard,{"onChange": "tuck-change"},e=>({...(e.hasAttribute("title")?{title:e.getAttribute("title")!}:{}),...(e.hasAttribute("description")?{description:e.getAttribute("description")!}:{}),...(e.hasAttribute("archived")?{initialArchived:true}:{})}),(key,value)=>({archived:value}))
