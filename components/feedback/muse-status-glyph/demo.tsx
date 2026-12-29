import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import {
  StatusGlyph,
  type StatusGlyphScheme,
  type StatusGlyphStatus,
} from "./StatusGlyph"

type Tuning = { status?: string; progress?: number; size?: number; scheme?: string }
type Item = { id: string; name: string; meta: string; status: StatusGlyphStatus; progress?: number }

const SCENES: Record<string, { title: string; action: string; items: Item[]; failId: string }> = {
  sync: {
    title: "岚山网盘 · 同步队列",
    action: "开始同步",
    failId: "album",
    items: [
      { id: "trip", name: "海岛旅行原片", meta: "214 张 · 1.8 GB", status: "done", progress: 100 },
      { id: "album", name: "家庭相册备份", meta: "862 张 · 3.4 GB", status: "working", progress: 46 },
      { id: "memo", name: "录音备忘", meta: "12 条 · 96 MB", status: "queued" },
      { id: "books", name: "电子书库", meta: "47 本 · 210 MB", status: "queued" },
    ],
  },
  ai: {
    title: "绘图助手 · 生成任务",
    action: "开始生成",
    failId: "poster",
    items: [
      { id: "logo", name: "市集招牌字稿", meta: "4 张候选", status: "done", progress: 100 },
      { id: "poster", name: "夏日市集海报背景", meta: "竖版 3:4", status: "working", progress: 31 },
      { id: "sticker", name: "贴纸套组", meta: "16 枚", status: "paused", progress: 58 },
      { id: "banner", name: "横幅延展图", meta: "宽版 21:9", status: "queued" },
    ],
  },
}

const STATUS_TEXT: Record<StatusGlyphStatus, string> = {
  queued: "排队中", working: "进行中", done: "已完成", error: "失败", paused: "已暂停",
}

const BTN = `
.sg-demo-btn{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1px solid rgba(127,140,160,.45);background:transparent;color:inherit;cursor:pointer}
.sg-demo-btn:hover{border-color:currentColor}
.sg-demo-btn[aria-pressed="true"]{font-weight:700;box-shadow:inset 0 0 0 1px currentColor}
`

function Demo() {
  const [sceneKey, setSceneKey] = useState<keyof typeof SCENES>("sync")
  const [items, setItems] = useState<Item[]>(SCENES.sync.items)
  const [running, setRunning] = useState(false)
  const [dark, setDark] = useState(false)
  const [tuning, setTuning] = useState<Tuning>({})
  const failedOnce = useRef(false)
  const featRef = useRef<HTMLDivElement>(null)
  const prevTuning = useRef<Tuning>({})

  const rangeScrolled = useRef(false)
  useEffect(() => {
    const el = document.getElementById("demo")
    // Scroll just enough that the featured glyph and the tuning panel
    // share the screen: glyph near the top, panel header still peeking
    // at the bottom. Never scroll when the glyph is already visible,
    // so the panel is not pushed out of frame.
    const bringIntoView = () => {
      const feat = featRef.current
      if (!feat) return
      const rect = feat.getBoundingClientRect()
      const vh = window.innerHeight
      if (rect.top >= 8 && rect.bottom <= vh - 8) return
      const featTop = rect.top + window.scrollY
      const panel = document.querySelector(".tuning")
      const panelTop = panel
        ? panel.getBoundingClientRect().top + window.scrollY
        : featTop + rect.height
      // Prefer glyph at ~18% of the viewport, but not so far that the
      // panel header drops below the fold; clamp between the two.
      const wanted = featTop - vh * 0.18
      // Scrolling further up than panelLimit pushes the panel header
      // below the fold; scrolling less than featTop - 16 clips the glyph.
      const panelLimit = panelTop - (vh - 120)
      const target = Math.max(Math.min(Math.max(wanted, panelLimit), featTop - 16), 0)
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" })
    }
    const fn = (e: Event) => {
      const next = (e as CustomEvent<Tuning>).detail ?? {}
      const prev = prevTuning.current
      prevTuning.current = next
      setTuning(next)
      const discrete =
        (next.status && next.status !== prev.status) ||
        (next.scheme && next.scheme !== prev.scheme)
      const range =
        (typeof next.progress === "number" && next.progress !== prev.progress) ||
        (typeof next.size === "number" && next.size !== prev.size)
      // Discrete changes morph above the panel: bring the glyph in.
      // Continuous sliders scroll only on their first change, so the
      // effect is seen once without fighting the drag afterwards.
      if (discrete) {
        rangeScrolled.current = false
        window.setTimeout(bringIntoView, 60)
      } else if (range && !rangeScrolled.current) {
        rangeScrolled.current = true
        window.setTimeout(bringIntoView, 60)
      }
    }
    el?.addEventListener("md-preview", fn)
    return () => el?.removeEventListener("md-preview", fn)
  }, [])

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setItems(prev => {
        const next = prev.map(i => ({ ...i }))
        const cur = next.find(i => i.status === "working")
        if (!cur) {
          const queued = next.find(i => i.status === "queued")
          if (queued) { queued.status = "working"; queued.progress = 0 }
          else setRunning(false)
          return next
        }
        cur.progress = Math.min(100, (cur.progress ?? 0) + 3 + Math.random() * 4)
        if (cur.id === SCENES[sceneKey].failId && !failedOnce.current && cur.progress >= 68) {
          failedOnce.current = true
          cur.status = "error"
          setRunning(false)
        } else if (cur.progress >= 100) {
          cur.status = "done"
        }
        return next
      })
    }, 110)
    return () => window.clearInterval(timer)
  }, [running, sceneKey])

  const scheme = (["signal", "mono", "soft"].includes(tuning.scheme ?? "")
    ? tuning.scheme
    : "signal") as StatusGlyphScheme
  const featStatus = (["queued", "working", "done", "error", "paused"].includes(tuning.status ?? "")
    ? tuning.status
    : "working") as StatusGlyphStatus
  const featProgress = typeof tuning.progress === "number" ? tuning.progress : 62
  const featSize = typeof tuning.size === "number" ? tuning.size : 56

  const switchScene = (key: keyof typeof SCENES) => {
    setSceneKey(key)
    setItems(SCENES[key].items)
    setRunning(false)
    failedOnce.current = false
  }
  const start = () => {
    setItems(prev => {
      const next = prev.map(i => ({ ...i }))
      const retry = next.find(i => i.status === "error")
      if (retry) { retry.status = "working" }
      else if (!next.some(i => i.status === "working")) {
        const q = next.find(i => i.status === "queued" || i.status === "paused")
        if (q) q.status = "working"
      }
      return next
    })
    setRunning(true)
  }
  const pause = () => {
    setRunning(false)
    setItems(prev => prev.map(i => (i.status === "working" ? { ...i, status: "paused" as const } : i)))
  }
  const reset = () => switchScene(sceneKey)
  const hasError = items.some(i => i.status === "error")
  const allDone = items.every(i => i.status === "done")

  const theme = dark
    ? ({
        "--md-glyph-queued": "#8b96a9",
        "--md-glyph-working": "#8fa8ff",
        "--md-glyph-done": "#4cc38a",
        "--md-glyph-error": "#ff8585",
        "--md-glyph-paused": "#f0b64f",
        "--md-glyph-mono": "#d6dce8",
      } as CSSProperties)
    : undefined

  return (
    <div
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 460, margin: "0 auto", padding: "18px 18px 20px", borderRadius: 18,
        background: dark ? "#12161f" : "#f2f4f8", color: dark ? "#e6eaf2" : "#232a38",
        ...theme,
      }}
    >
      <style>{BTN}</style>
      <div ref={featRef} style={{ display: "flex", alignItems: "center", gap: 16, padding: "4px 2px 16px" }}>
        <StatusGlyph status={featStatus} progress={featProgress} size={featSize} scheme={scheme} />
        <div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>
            {STATUS_TEXT[featStatus]}
            {featStatus === "working" ? ` ${Math.round(featProgress)}%` : ""}
          </div>
          <div style={{ fontSize: 13, opacity: 0.62, marginTop: 2 }}>
            {sceneKey === "sync" ? "家庭相册备份 · 3.4 GB" : "夏日市集海报背景 · 竖版 3:4"}
          </div>
        </div>
      </div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
        {(Object.keys(SCENES) as (keyof typeof SCENES)[]).map(key => (
          <button key={key} type="button" className="sg-demo-btn" aria-pressed={sceneKey === key}
            onClick={() => switchScene(key)}>
            {key === "sync" ? "文件同步" : "AI 生成"}
          </button>
        ))}
        <span style={{ flex: 1 }} />
        <button type="button" className="sg-demo-btn" aria-pressed={dark} onClick={() => setDark(d => !d)}>
          深色
        </button>
      </div>

      <div style={{
        borderRadius: 14, padding: "6px 14px",
        background: dark ? "#1a1f2b" : "#ffffff",
        border: `1px solid ${dark ? "#2a3142" : "#e2e7f0"}`,
      }}>
        <div style={{ fontSize: 13, fontWeight: 700, padding: "10px 0 4px" }}>{SCENES[sceneKey].title}</div>
        {items.map(item => (
          <div key={item.id} style={{
            display: "flex", alignItems: "center", gap: 12, padding: "10px 0",
            borderTop: `1px solid ${dark ? "#262d3e" : "#edf0f6"}`,
          }}>
            <StatusGlyph status={item.status} progress={item.progress} size={26} scheme={scheme} decorative />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {item.name}
              </div>
              <div style={{ fontSize: 12, opacity: 0.58 }}>{item.meta}</div>
            </div>
            <div style={{ fontSize: 12.5, opacity: 0.75, fontVariantNumeric: "tabular-nums" }}>
              {STATUS_TEXT[item.status]}
              {item.status === "working" && item.progress !== undefined
                ? ` ${Math.round(item.progress)}%`
                : item.status === "error" && item.progress !== undefined
                  ? ` · 停在 ${Math.round(item.progress)}%`
                  : ""}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
        <button type="button" className="sg-demo-btn" onClick={start} disabled={running || allDone}>
          {hasError ? "重试失败项" : SCENES[sceneKey].action}
        </button>
        <button type="button" className="sg-demo-btn" onClick={pause} disabled={!running}>
          暂停
        </button>
        <button type="button" className="sg-demo-btn" onClick={reset}>
          重置
        </button>
      </div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
