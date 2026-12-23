import { useState, type CSSProperties } from "react"
import { createRoot } from "react-dom/client"
import { SpineIndex, type SpineItem } from "./SpineIndex"

const DOC_ITEMS: SpineItem[] = [
  { id: "intro", label: "背景与目标", weight: 280, meta: "280 字", content: "明确本次设计系统重构的范围、成功指标以及不破坏线上接口的迁移边界。" },
  { id: "tokens", label: "设计变量与主题", weight: 1260, meta: "1.3k 字", content: "定义色彩、间距、圆角、阴影的语义 Token，确保同一组件只需覆盖 3–5 个变量即可切换浅色、暗色和品牌色。" },
  { id: "motion", label: "动效曲线与手感", weight: 890, meta: "890 字", content: "区分高频轻交互（120–240ms 强 ease-out）与确认/状态切换（阻尼弹簧），所有动画必须可中断并支持减少动态效果。" },
  { id: "a11y", label: "无障碍清单", weight: 410, meta: "410 字", content: "键盘焦点环、ARIA 状态同步、触屏热区不小于 40px、对比度校验与读屏播报。" },
  { id: "api", label: "组件接口规范", weight: 1640, meta: "1.6k 字", content: "强制数据与 UI 解耦：支持受控与非受控模式、标准事件回调、边界空状态与 TypeScript 类型导出。" },
  { id: "release", label: "验收与发布", weight: 320, meta: "320 字", content: "使用两套异构业务数据验证复用性，通过后合入主分支并触发静态站点部署。" },
]

const COURSE_ITEMS: SpineItem[] = [
  { id: "c1", label: "01 · 什么是好手感", weight: 4, meta: "4 min", content: "对比突然跳变、线性匀速与阻尼弹簧的心理感知差异。" },
  { id: "c2", label: "02 · 指针速度采样", weight: 14, meta: "14 min", content: "如何在 pointermove 中用滑动窗口稳定估算释放速度并避免抖动。" },
  { id: "c3", label: "03 · 中断与接续", weight: 19, meta: "19 min", content: "用户操作到一半突然反向时，如何从当前瞬时状态平滑接续。" },
  { id: "c4", label: "04 · 键盘与触屏对等", weight: 7, meta: "7 min", content: "确保拖拽/扫选手势始终拥有等价的方向键与点击路径。" },
  { id: "c5", label: "05 · 发布前性能检查", weight: 9, meta: "9 min", content: "排查重排重绘、合成层滥用与内存泄漏。" },
]

const THEMES: Record<string, CSSProperties> = {
  light: {},
  dark: {
    "--md-si-surface": "#1c1c21",
    "--md-si-fg": "#f4f4f5",
    "--md-si-fg-muted": "#a1a1aa",
    "--md-si-accent": "#9aafff",
    "--md-si-rib": "rgba(255,255,255,0.28)",
    "--md-si-border": "rgba(255,255,255,0.12)",
  } as CSSProperties,
}

const chip = (active: boolean): CSSProperties => ({
  appearance: "none",
  border: "1px solid rgba(127,127,127,0.3)",
  background: active ? "#18181b" : "transparent",
  color: active ? "#fff" : "inherit",
  borderRadius: 8,
  padding: "5px 10px",
  fontSize: 12,
  cursor: "pointer",
})

function Demo() {
  const [dataset, setDataset] = useState<"doc" | "course">("doc")
  const [theme, setTheme] = useState<"light" | "dark">("light")
  const [active, setActive] = useState("tokens")
  const [progress, setProgress] = useState(0.45)

  const switchDataset = (next: "doc" | "course") => {
    setDataset(next)
    setActive(next === "doc" ? "tokens" : "c2")
  }

  return (
    <div style={{ width: "100%", maxWidth: 620, display: "grid", gap: 16, ...THEMES[theme] }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button type="button" style={chip(dataset === "doc")} onClick={() => switchDataset("doc")}>文档大纲（按字数）</button>
          <button type="button" style={chip(dataset === "course")} onClick={() => switchDataset("course")}>课程章节（按时长）</button>
          <button type="button" style={chip(theme === "dark")} onClick={() => setTheme(t => (t === "light" ? "dark" : "light"))}>
            {theme === "dark" ? "暗色变量" : "浅色变量"}
          </button>
        </div>
        <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, opacity: 0.78 }}>
          章内进度
          <input
            type="range"
            min="0"
            max="100"
            value={Math.round(progress * 100)}
            onChange={e => setProgress(Number(e.currentTarget.value) / 100)}
          />
        </label>
      </div>

      <SpineIndex
        key={dataset}
        hidePreview={false}
        items={dataset === "doc" ? DOC_ITEMS : COURSE_ITEMS}
        value={active}
        onValueChange={setActive}
        progress={progress}
        ariaLabel={dataset === "doc" ? "文档章节索引" : "课程章节索引"}
      />
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
