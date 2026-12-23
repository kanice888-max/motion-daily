import {ImageDrop, type ImageDropProps} from "./ImageDrop"
import {mountExamples} from "../../shared/demo-shell"

const examples=[
  {
    "label": "文章封面",
    "maxBytes": 5242880
  },
  {
    "label": "售后凭证",
    "maxBytes": 2097152
  }
] as Parameters<typeof ImageDrop>[0][]
mountExamples<ImageDropProps>(ImageDrop,examples)
