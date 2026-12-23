import {ImageDrop} from "./ImageDrop"
import {defineWidget} from "../../shared/reuse"

defineWidget("md-image-drop", ImageDrop, {"onChange":"image-drop-change","onError":"image-drop-error"})
