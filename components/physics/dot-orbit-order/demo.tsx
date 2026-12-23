import {PriorityList, type PriorityListProps} from "./PriorityList"
import {mountExamples} from "../../shared/demo-shell"

const examples=[
  {
    "label": "今日处理顺序",
    "items": [
      {
        "id": "cart",
        "label": "修复结算页报错",
        "detail": "商城 · 线上问题"
      },
      {
        "id": "copy",
        "label": "核对上架文案",
        "detail": "内容 · 12 款商品"
      },
      {
        "id": "pic",
        "label": "替换首页头图",
        "detail": "设计 · 移动端"
      },
      {
        "id": "report",
        "label": "整理周报",
        "detail": "运营 · 本周数据"
      }
    ]
  },
  {
    "label": "播客播放队列",
    "items": [
      {
        "id": "a",
        "label": "雨后街巷",
        "detail": "08:23"
      },
      {
        "id": "b",
        "label": "深海之声",
        "detail": "12:56"
      },
      {
        "id": "c",
        "label": "暮色",
        "detail": "04:12"
      }
    ]
  }
] as Parameters<typeof PriorityList>[0][]
mountExamples<PriorityListProps>(PriorityList,examples)
