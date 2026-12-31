import { SortGlide, type SortGlideColumn, type SortGlideRow } from "./SortGlide"

const settings = {"scheme":"ledger","density":"comfortable","duration":550} as const

const columns: SortGlideColumn[] = [
  { key: "batch", label: "烘焙批次", align: "left" },
  { key: "moisture", label: "含水率", format: "percent" },
  { key: "roast", label: "烘焙度", format: "number", suffix: " 度" },
  { key: "score", label: "杯测分", format: "decimal" },
]

const rows: SortGlideRow[] = [
  { id: "c1", batch: "云岭 · 一月批", moisture: 0.104, roast: 62, score: 86.5 },
  { id: "c2", batch: "河谷 · 一月批", moisture: 0.098, roast: 58, score: 88.0 },
  { id: "c3", batch: "高原 · 十二月批", moisture: 0.112, roast: 66, score: 84.5 },
  { id: "c4", batch: "林边 · 一月批", moisture: 0.101, roast: 60, score: 87.5 },
  { id: "c5", batch: "雾山 · 十二月批", moisture: 0.108, roast: 64, score: 85.0 },
]

export default function Example() {
  return (
    <SortGlide
      {...settings}
      columns={columns}
      rows={rows}
      caption="咖啡豆烘焙批次，按含水率、烘焙度或杯测分排序"
      defaultSortKey="score"
      onSortChange={sort => console.log("sorted by", sort.key, sort.dir, sort.order)}
    />
  )
}
