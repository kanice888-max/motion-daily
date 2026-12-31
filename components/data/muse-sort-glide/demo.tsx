import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import {
  SortGlide,
  type SortGlideColumn,
  type SortGlideDir,
  type SortGlideRow,
  type SortGlideScheme,
} from "./SortGlide"

type Tuning = { scheme?: string; density?: string; duration?: number }

const SCENES: Record<
  string,
  {
    tab: string
    heading: string
    caption: string
    columns: SortGlideColumn[]
    rows: SortGlideRow[]
    defaultSortKey: string
  }
> = {
  books: {
    tab: "书店畅销",
    heading: "栖迟书店 · 本周畅销",
    caption: "本周畅销书，按销量、库存或评分排序",
    defaultSortKey: "sales",
    columns: [
      { key: "title", label: "书名", align: "left" },
      { key: "sales", label: "本周销量", format: "number", suffix: " 本" },
      { key: "stock", label: "库存", format: "number" },
      { key: "rating", label: "评分", format: "decimal" },
    ],
    rows: [
      { id: "b1", title: "山外有山", sales: 412, stock: 36, rating: 4.8 },
      { id: "b2", title: "慢煮生活", sales: 386, stock: 58, rating: 4.6 },
      { id: "b3", title: "海岛来信", sales: 351, stock: 12, rating: 4.9 },
      { id: "b4", title: "城市漫游指南", sales: 298, stock: 74, rating: 4.4 },
      { id: "b5", title: "夜航船", sales: 264, stock: 9, rating: 4.7 },
      { id: "b6", title: "手作时光", sales: 187, stock: 45, rating: 4.3 },
      { id: "b7", title: "远山回声", sales: 143, stock: 61, rating: 4.5 },
    ],
  },
  cinema: {
    tab: "影院票房",
    heading: "星幕影城 · 今日票房",
    caption: "今日上映影片，按票房、上座率或场次排序",
    defaultSortKey: "box",
    columns: [
      { key: "title", label: "影片", align: "left" },
      { key: "box", label: "票房", format: "money" },
      { key: "rate", label: "上座率", format: "percent" },
      { key: "shows", label: "场次", format: "number", suffix: " 场" },
    ],
    rows: [
      { id: "m1", title: "雾桥", box: 86400, rate: 0.82, shows: 14 },
      { id: "m2", title: "夏日终曲", box: 72900, rate: 0.76, shows: 12 },
      { id: "m3", title: "纸飞机大赛", box: 51200, rate: 0.64, shows: 10 },
      { id: "m4", title: "深海食堂", box: 47800, rate: 0.91, shows: 6 },
      { id: "m5", title: "风起长街", box: 33500, rate: 0.58, shows: 11 },
      { id: "m6", title: "小小发明家", box: 21900, rate: 0.47, shows: 8 },
    ],
  },
}

const BTN = `
.sg-demo-btn{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1px solid rgba(127,140,160,.45);background:transparent;color:inherit;cursor:pointer}
.sg-demo-btn:hover{border-color:currentColor}
.sg-demo-btn[aria-pressed="true"]{font-weight:700;box-shadow:inset 0 0 0 1px currentColor}
@media (max-width:480px){.sg-demo-btn{padding:4px 9px;font-size:12px}.sg-demo-spacer{display:none}.sg-demo-card{padding:14px 10px 16px !important}}
`

function Demo() {
  const [sceneKey, setSceneKey] = useState<keyof typeof SCENES>("books")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const [sort, setSort] = useState<{ key: string; dir: SortGlideDir }>({
    key: SCENES.books.defaultSortKey,
    dir: "desc",
  })
  const prevTuning = useRef<Tuning>({})
  const sortRef = useRef(sort)
  sortRef.current = sort

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => {
      const next = ((e as CustomEvent<Tuning>).detail ?? {}) as Tuning
      const prev = prevTuning.current
      // Duration only shows while rows glide: flip the current sort to show it.
      if (typeof next.duration === "number" && next.duration !== prev.duration) {
        setSort(s => ({ key: s.key, dir: s.dir === "desc" ? "asc" : "desc" }))
        // Keep the whole table in view so the glide can be watched end to end.
        const table = document.querySelector(".md-sg")
        if (table && table.getBoundingClientRect().top < 0) {
          table.scrollIntoView({ block: "start", behavior: "smooth" })
        }
      }
      prevTuning.current = next
      setTuning(next)
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  const scene = SCENES[sceneKey]
  const switchScene = (key: keyof typeof SCENES) => {
    setSceneKey(key)
    setSort({ key: SCENES[key].defaultSortKey, dir: "desc" })
  }

  const theme = dark
    ? ({
        "--md-sg-surface": "#141a20",
        "--md-sg-ink": "#e6edf4",
        "--md-sg-muted": "#93a4b4",
        "--md-sg-border": "#2a343f",
        "--md-sg-accent": "#7aa7ff",
        "--md-sg-sorted-bg": "#1f2a38",
        "--md-sg-rank-bg": "#232d37",
      } as CSSProperties)
    : undefined

  const scheme: SortGlideScheme =
    tuning.scheme === "ink" || tuning.scheme === "pine" ? tuning.scheme : "ledger"
  const cardBg = dark
    ? "#0f1318"
    : scheme === "ink"
      ? "#232830"
      : scheme === "pine"
        ? "#e9f0e9"
        : "#eef1f5"
  const cardInk = dark || scheme === "ink" ? "#e6edf4" : "#1c2733"

  return (
    <div
      className="sg-demo-card"
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 550, margin: "0 auto", padding: "18px 18px 20px", borderRadius: 18,
        background: cardBg, color: cardInk,
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {(Object.keys(SCENES) as (keyof typeof SCENES)[]).map(key => (
          <button key={key} type="button" className="sg-demo-btn" aria-pressed={sceneKey === key}
            onClick={() => switchScene(key)}>
            {SCENES[key].tab}
          </button>
        ))}
        <span className="sg-demo-spacer" style={{ flex: 1 }} />
        <button type="button" className="sg-demo-btn" aria-pressed={dark} onClick={() => setDark(d => !d)}>
          深色
        </button>
      </div>

      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>{scene.heading}</div>
      <SortGlide
        columns={scene.columns}
        rows={scene.rows}
        caption={scene.caption}
        sortKey={sort.key}
        sortDir={sort.dir}
        onSortChange={next => setSort({ key: next.key, dir: next.dir })}
        scheme={scheme}
        density={tuning.density === "compact" ? "compact" : "comfortable"}
        duration={typeof tuning.duration === "number" ? tuning.duration : 550}
        style={theme}
      />
      <div style={{ fontSize: 13, opacity: 0.62, marginTop: 10 }}>
        点表头换一种排法，行会滑到新位置而不是跳过去。
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
