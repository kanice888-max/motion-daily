import {PeelTicket} from "./PeelTicket"
import {mountExamples} from "../../../components/shared/demo-shell"
const examples=[{"title": "SAMPLE RECEIPT · 0784", "amount": "84.00", "unit": "£", "description": "Studio materials · Example", "items": [{"label": "Paper stock", "amount": "£38.00"}, {"label": "Ink & finishing", "amount": "£32.00"}, {"label": "Delivery", "amount": "£14.00"}]}, {"title": "订单明细 · 示例", "amount": "299", "unit": "¥", "description": "订单 #1088", "items": [{"label": "商品", "amount": "¥279"}, {"label": "运费", "amount": "¥20"}]}] as Parameters<typeof PeelTicket>[0][]
mountExamples(PeelTicket,examples)
