import {RouteFork,type RouteForkProps} from "./RouteFork"
import {defineWidget} from "../../shared/reuse"
defineWidget("md-route-fork",RouteFork,{onChange:"route-change"},el=>el.hasAttribute("value")?{value:el.getAttribute("value")}:{} as Partial<RouteForkProps>)
