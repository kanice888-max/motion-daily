import {TraceReceipt} from "./TraceReceipt"
import {defineWidget} from "../../../components/shared/reuse"
defineWidget("md-dot-trace-receipt",TraceReceipt,{"onSelect": "trace-select", "onRetry": "trace-retry", "onPause": "trace-pause", "onResume": "trace-resume"})
