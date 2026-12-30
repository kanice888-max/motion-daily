import { BreadcrumbFold } from "./BreadcrumbFold"

const path = [
  { id: "docs", label: "文档中心" },
  { id: "manual", label: "产品手册" },
  { id: "mobile", label: "移动端" },
  { id: "offline", label: "离线模式" },
  { id: "sync", label: "同步冲突处理" },
] as const

const settings = {"maxVisible":4,"scheme":"slate","separator":"chevron"} as const

export default function Example() {
  return (
    <BreadcrumbFold
      {...settings}
      items={[...path]}
      onNavigate={(item) => console.log("go to", item.id)}
    />
  )
}
