import {MarginNote,type MarginNoteProps} from "./MarginNote"
import {mountExamples} from "../../components/shared/demo-shell"
const examples:MarginNoteProps[]=[{"title": "The quiet hours", "text": "A small collection of places to be alone.", "note": "Visit just after opening. Bring a book and leave your phone at home.", "noteLabel": "Editor's note"}, {"title": "付款方式更新", "text": "新银行卡将用于下次自动扣款。", "note": "当前订单仍保留原支付方式，请在账单页核对。", "noteLabel": "查看条款", "defaultOpen": true}]
mountExamples(MarginNote,examples)
