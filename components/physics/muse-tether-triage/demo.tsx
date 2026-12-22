import { createRoot } from "react-dom/client"
import { TetherTriage, type TetherItem } from "./TetherTriage"

// Demo data set 1: a personal task queue. The README example uses a
// different business set (support tickets) to prove the swap-data test.
const TASK_QUEUE: TetherItem[] = [
  { id: "brief", title: "确认首页主视觉终稿", meta: "设计评审 · 今天 16:00 前", tag: "待确认" },
  { id: "invoice", title: "整理本月报销单据", meta: "财务 · 3 张发票待归类", tag: "行政" },
  { id: "call", title: "回电确认周四的访谈", meta: "访谈对象已回复两个时间", tag: "沟通" },
  { id: "notes", title: "把灵感碎片归到案例库", meta: "12 条截图与链接未整理", tag: "收集箱" },
]

createRoot(document.getElementById("demo")!).render(
  <TetherTriage items={TASK_QUEUE} label="任务分诊" onDecision={d => console.log(d)} />,
)
