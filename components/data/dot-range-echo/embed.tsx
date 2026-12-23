import {SegmentedMeter} from "./SegmentedMeter"
import {SpacePlanner} from "./SpacePlanner"
import {defineWidget} from "../../shared/reuse"

defineWidget("md-space-planner", SpacePlanner, {"onChange":"space-planner-change"})
defineWidget("md-segmented-meter", SegmentedMeter, {})
