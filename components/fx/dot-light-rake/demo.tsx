import {PrivacyVeil, type PrivacyVeilProps} from "./PrivacyVeil"
import {mountExamples} from "../../shared/demo-shell"

const examples=[
  {
    "label": "收件人电话",
    "text": "138 0000 0000"
  },
  {
    "label": "项目联系邮箱",
    "text": "studio@example.com"
  }
] as Parameters<typeof PrivacyVeil>[0][]
mountExamples<PrivacyVeilProps>(PrivacyVeil,examples)
