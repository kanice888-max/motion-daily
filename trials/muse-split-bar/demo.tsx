import {createRoot} from "react-dom/client"
import {SplitBar, type SplitPerson} from "./SplitBar"

// Demo data set 1: splitting a ¥360 dinner bill three ways. The README
// example uses a different business set (quarterly budget) instead.
const DINNER: SplitPerson[] = [
  {id: "me", name: "我", color: "#2f9e6e"},
  {id: "lin", name: "林小满", color: "#d98a1f"},
  {id: "zhe", name: "周哲", color: "#5b83d6"},
]

const element = document.getElementById("demo")
if (element)
  createRoot(element).render(
    <SplitBar title="聚餐分账" total={360} people={DINNER} onChange={c => console.log(c)} />,
  )
