import {ZipperRange} from "./ZipperRange"
import {defineWidget} from "../../shared/reuse"
import "./showcase.css"
defineWidget("md-zipper-range",ZipperRange,{onChange:"range-change",onPreview:"range-preview"})
