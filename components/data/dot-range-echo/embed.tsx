import {SpacePlanner} from "./SpacePlanner"
import {defineWidget} from "../../shared/reuse"

defineWidget("md-space-planner", SpacePlanner, {"onChange":"space-planner-change"})
