import {TimeSlots} from "./TimeSlots"
import {defineWidget} from "../../shared/reuse"

defineWidget("md-time-slots", TimeSlots, {"onChange":"time-slots-change"})
