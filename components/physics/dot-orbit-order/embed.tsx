import {PriorityList} from "./PriorityList"
import {defineWidget} from "../../shared/reuse"

defineWidget("md-priority-list", PriorityList, {"onChange":"priority-list-change"})
