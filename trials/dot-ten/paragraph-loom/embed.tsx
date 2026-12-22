import {ParagraphLoom} from "./ParagraphLoom"
import {defineWidget} from "../../../components/shared/reuse"
defineWidget("md-dot-paragraph-loom",ParagraphLoom,{"onChange": "loom-change", "onJustifyChange": "loom-align"})
