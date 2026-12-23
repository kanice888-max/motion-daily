import {InkRegister} from "./InkRegister"
import {defineWidget} from "../../components/shared/reuse"
import "./showcase.css"
defineWidget("md-ink-register",InkRegister,{},e=>e.hasAttribute("data-show-marks")?{marks:true}:{})
