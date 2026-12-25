import {MosaicDive} from "./MosaicDive"
import {defineWidget} from "../../shared/reuse"
import "./showcase.css"
defineWidget("md-mosaic-dive",MosaicDive,{onNavigate:"mosaic-navigate"})
