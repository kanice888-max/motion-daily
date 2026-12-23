import {SlopeLedger,type SlopeLedgerProps} from "./SlopeLedger"
import {mountExamples} from "../../components/shared/demo-shell"
const examples:SlopeLedgerProps[]=[{"beforeLabel": "Last month", "afterLabel": "This month", "unit": "%", "items": [{"id": "read", "label": "Read rate", "before": 42, "after": 63}, {"id": "click", "label": "Conversion", "before": 37, "after": 30}, {"id": "save", "label": "Bookmarks", "before": 18, "after": 45}]}, {"beforeLabel": "上一季度", "afterLabel": "当前季度", "unit": "万", "items": [{"id": "a", "label": "净收入", "before": -12, "after": 20}, {"id": "b", "label": "运营成本变化", "before": 13, "after": -4}, {"id": "c", "label": "退款差额", "before": 0, "after": 0}]}]
mountExamples(SlopeLedger,examples)
