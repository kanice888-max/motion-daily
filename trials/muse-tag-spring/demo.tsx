import { createRoot } from "react-dom/client"
import { useEffect, useState, type CSSProperties } from "react"
import { TagSpring } from "./TagSpring"

type Tuning = { label?: string; maxTags?: number; tone?: string }

const TONES: Record<string, CSSProperties> = {
  clay: { "--md-tag-surface": "#fff8f2" } as CSSProperties,
  ink: { "--md-tag-accent": "#2b2620", "--md-tag-chip": "#e8e2d4", "--md-tag-surface": "#f4f0e6" } as CSSProperties,
  pine: { "--md-tag-accent": "#1f6f5c", "--md-tag-chip": "#e2efe8", "--md-tag-surface": "#f2f7f3" } as CSSProperties,
}
const DARK = {
  "--md-tag-fg": "#f2ede4", "--md-tag-muted": "#a79e8f", "--md-tag-surface": "#23201c",
  "--md-tag-border": "#453e33", "--md-tag-chip": "#332e26",
} as CSSProperties

const BTN = `
.tag-demo-btn{font:inherit;font-size:14px;padding:7px 14px;border-radius:999px;border:1px solid #d8d0bf;background:transparent;color:inherit;cursor:pointer}
.tag-demo-btn[aria-pressed="true"]{background:#2b2620;color:#f6f1e8;border-color:#2b2620}
.tag-demo-dark .tag-demo-btn{border-color:#4a443a}
.tag-demo-dark .tag-demo-btn[aria-pressed="true"]{background:#f2ede4;color:#23201c;border-color:#f2ede4}
`

function Demo() {
  const [layout, setLayout] = useState<"article" | "filter">("article")
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const [tags, setTags] = useState<string[]>(["交互设计", "动效"])
  const [filters, setFilters] = useState<string[]>(["深圳", "双休"])

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => setTuning((e as CustomEvent<Tuning>).detail ?? {})
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  useEffect(() => { if (tuning.tone) document.querySelector<HTMLInputElement>(".md-tag-spring__input")?.focus() }, [tuning.tone])
  const theme = dark ? DARK : {}
  const maxTags = typeof tuning.maxTags === "number" ? tuning.maxTags : 8
  const fieldLabel = typeof tuning.label === "string" && tuning.label
    ? tuning.label : undefined

  return (
    <div className={dark ? "tag-demo-dark" : undefined} style={{
      fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0, maxWidth: 600, margin: "0 auto", padding: "16px 16px 14px",
      borderRadius: 18, background: dark ? "#23201c" : "#fffdf8",
      color: dark ? "#f2ede4" : "#2b2620",
    }}>
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 18 }}>
        <button type="button" className="tag-demo-btn" aria-pressed={layout === "article"}
          onClick={() => setLayout("article")}>文章发布表单</button>
        <button type="button" className="tag-demo-btn" aria-pressed={layout === "filter"}
          onClick={() => setLayout("filter")}>职位筛选栏</button>
        <button type="button" className="tag-demo-btn" aria-pressed={dark}
          onClick={() => setDark(d => !d)}>{dark ? "浅色" : "深色换肤"}</button>
      </div>
      {layout === "article" ? (
        <div>
          <p style={{ margin: "0 2px 14px", fontSize: 17, fontWeight: 700 }}>发布文章</p>
          <p style={{ margin: "0 2px 16px", fontSize: 15, lineHeight: 1.65, opacity: .75 }}>
            《让控件自己说话：状态反馈的三种层次》——给文章加几个标签，读者更容易找到它。
          </p>
          <TagSpring value={tags} onChange={setTags} maxTags={maxTags}
            placeholder="输入标签后按回车，如：可用性"
            label={fieldLabel ?? "文章标签"} tone={(tuning.tone as "clay"|"ink"|"pine") ?? "clay"} style={theme} />
          <p style={{ margin: "4px 2px 0", fontSize: 13, opacity: .65 }}>
            试试粘贴「排版, 色彩，动效」一次加多个；重复输入已有标签看它提醒你。
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start", flexWrap: "wrap" }}>
          <div style={{ flex: "1 1 260px", minWidth: 230 }}>
            <TagSpring value={filters} onChange={setFilters} maxTags={maxTags}
              placeholder="添加筛选条件后按回车"
              label={fieldLabel ?? "筛选条件"} tone={(tuning.tone as "clay"|"ink"|"pine") ?? "clay"} style={theme} />
          </div>
          <p style={{ flex: "1 1 170px", margin: "8px 0 0", fontSize: 15, lineHeight: 1.65 }}>
            {filters.length
              ? `已按 ${filters.join("、")} 筛选，共 128 个职位。`
              : "未设置筛选条件，显示全部 2,406 个职位。"}
          </p>
        </div>
      )}
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
