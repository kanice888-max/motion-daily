import { createRoot } from "react-dom/client"
import { useEffect, useState, type CSSProperties } from "react"
import {
  BreadcrumbFold,
  type BreadcrumbFoldScheme,
  type BreadcrumbFoldSeparator,
  type BreadcrumbItem,
} from "./BreadcrumbFold"

type Tuning = { maxVisible?: number; scheme?: string; separator?: string }

const SCENES: Record<string, { title: string; path: BreadcrumbItem[]; children: string[][]; detail: [string, string][] }> = {
  drive: {
    title: "岚山网盘",
    path: [
      { id: "root", label: "全部文件" },
      { id: "shared", label: "团队共享" },
      { id: "spring", label: "春季发布" },
      { id: "visual", label: "视觉稿" },
      { id: "final", label: "终稿" },
      { id: "poster", label: "海报终稿.fig" },
    ],
    children: [
      ["团队共享", "个人文档", "归档"],
      ["春季发布", "秋季发布", "品牌手册"],
      ["视觉稿", "文案稿", "排期表.xlsx"],
      ["终稿", "探索稿", "素材包"],
      ["海报终稿.fig", "长图终稿.fig", "导出图"],
      [],
    ],
    detail: [["大小", "18.6 MB"], ["修改于", "今天 09:41"], ["协作者", "阿棠、老周、Mia"]],
  },
  shop: {
    title: "栖木家居",
    path: [
      { id: "home", label: "首页" },
      { id: "furniture", label: "家具" },
      { id: "living", label: "客厅家具" },
      { id: "sofa", label: "沙发" },
      { id: "three", label: "三人位" },
      { id: "cloud", label: "云朵三人沙发" },
    ],
    children: [
      ["家具", "灯具", "布艺"],
      ["客厅家具", "卧室家具", "餐厨"],
      ["沙发", "茶几", "电视柜"],
      ["三人位", "双人位", "单人位"],
      ["云朵三人沙发", "原木三人沙发", "亚麻三人沙发"],
      [],
    ],
    detail: [["价格", "¥3,299"], ["面料", "磨砂绒 · 米白"], ["库存", "现货 12 件"]],
  },
}

const BTN = `
.bf-demo-btn{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1px solid rgba(127,140,160,.45);background:transparent;color:inherit;cursor:pointer}
.bf-demo-btn:hover{border-color:currentColor}
.bf-demo-btn[aria-pressed="true"]{font-weight:700;box-shadow:inset 0 0 0 1px currentColor}
@media (max-width:480px){.bf-demo-btn{padding:4px 9px;font-size:12px}.bf-demo-spacer{display:none}}
`

function Demo() {
  const [sceneKey, setSceneKey] = useState<keyof typeof SCENES>("drive")
  const [depth, setDepth] = useState(SCENES.drive.path.length)
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => setTuning((e as CustomEvent<Tuning>).detail ?? {})
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  const scene = SCENES[sceneKey]
  const items = scene.path.slice(0, depth)
  const scheme = (["slate", "forest", "plum"].includes(tuning.scheme ?? "")
    ? tuning.scheme
    : "slate") as BreadcrumbFoldScheme
  const separator = (tuning.separator === "slash" ? "slash" : "chevron") as BreadcrumbFoldSeparator
  const maxVisible = typeof tuning.maxVisible === "number" ? tuning.maxVisible : 4
  const kids = scene.children[depth - 1] ?? []

  const switchScene = (key: keyof typeof SCENES) => {
    setSceneKey(key)
    setDepth(SCENES[key].path.length)
  }

  const theme = dark
    ? ({
        "--md-crumb-surface": "#1b222e",
        "--md-crumb-text": "#e6ebf4",
        "--md-crumb-muted": "#93a1b5",
        "--md-crumb-accent": "#7ea6dd",
        "--md-crumb-border": "#2c3646",
      } as CSSProperties)
    : undefined

  return (
    <div
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 520, margin: "0 auto", padding: "18px 18px 20px", borderRadius: 18,
        background: dark ? "#12161f" : "#f2f4f8", color: dark ? "#e6eaf2" : "#232a38",
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {(Object.keys(SCENES) as (keyof typeof SCENES)[]).map(key => (
          <button key={key} type="button" className="bf-demo-btn" aria-pressed={sceneKey === key}
            onClick={() => switchScene(key)}>
            {key === "drive" ? "网盘路径" : "电商类目"}
          </button>
        ))}
        <span className="bf-demo-spacer" style={{ flex: 1 }} />
        <button type="button" className="bf-demo-btn" aria-pressed={dark} onClick={() => setDark(d => !d)}>
          深色
        </button>
        <button type="button" className="bf-demo-btn"
          onClick={() => setDepth(scene.path.length)} disabled={depth === scene.path.length}>
          回到最深层
        </button>
      </div>

      <div style={{
        borderRadius: 14, padding: "16px 16px 8px",
        background: dark ? "#1a1f2b" : "#ffffff",
        border: `1px solid ${dark ? "#2a3142" : "#e2e7f0"}`,
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>{scene.title}</div>
        <BreadcrumbFold
          items={items}
          maxVisible={maxVisible}
          scheme={scheme}
          separator={separator}
          style={theme}
          onNavigate={(_item, index) => setDepth(index + 1)}
        />
        <div style={{ marginTop: 8 }}>
          {kids.length === 0 ? (
            scene.detail.map(([k, v]) => (
              <div key={k} style={{
                display: "flex", gap: 16, padding: "10px 2px", fontSize: 13.5,
                borderTop: `1px solid ${dark ? "#262d3e" : "#edf0f6"}`,
              }}>
                <span style={{ width: 52, opacity: 0.55 }}>{k}</span>
                <span style={{ fontWeight: 600 }}>{v}</span>
              </div>
            ))
          ) : (
            kids.map(name => (
              <div key={name} style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 2px",
                borderTop: `1px solid ${dark ? "#262d3e" : "#edf0f6"}`, fontSize: 14,
              }}>
                <span aria-hidden="true" style={{ opacity: 0.45 }}>▸</span>
                <span>{name}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
