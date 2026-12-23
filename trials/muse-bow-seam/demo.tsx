import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { BowSeam, type BowScene, type BowSeamProps } from "./BowSeam"

const SKYLINE = [34, 52, 41, 63, 47, 58, 38, 55, 44, 66, 49, 36]

const FOGGY: BowScene = {
  label: "原图", caption: "原图：雾天灰蒙，建筑只剩剪影",
  sky: ["#b9bcb6", "#d8d5cb"], building: "#8d8f88", orb: "#e6e2d4", heights: SKYLINE,
}
const CLEAR: BowScene = {
  label: "修图后", caption: "修图后：去雾提亮，天空与楼体分开",
  sky: ["#7fb2d9", "#dceef7"], building: "#3d5a74", orb: "#ffd166", heights: SKYLINE,
}
const DAY: BowScene = {
  label: "白天", caption: "白天：办公楼正常营业",
  sky: ["#8ec7e8", "#e8f4fa"], building: "#5b7a94", orb: "#ffcf5c", heights: SKYLINE,
}
const NIGHT: BowScene = {
  label: "夜晚", caption: "夜晚：同一排楼，窗灯亮起",
  sky: ["#141c33", "#33415e"], building: "#10141f", orb: "#f2ead2", lit: true, heights: SKYLINE,
}

type Tuning = Partial<BowSeamProps> & { tone?: string }
const clampPos = (v: number) => Math.min(100, Math.max(0, Math.round(v * 10) / 10))

// Demo-only page styles: narrow side layout stacks vertically, and the
// tuning colour pills get a solid dot in their own colour.
const DEMO_CSS = `
.bow-demo-side{display:flex;gap:16px;align-items:flex-start}
.bow-demo-side__stage{flex:0 0 300px;max-width:100%;min-width:0}
.bow-demo-side__text{flex:1;min-width:150px}
@media (max-width:560px){
  .bow-demo-side{flex-direction:column}
  .bow-demo-side__stage{flex:none;width:100%}
  .bow-demo-side__text{min-width:0;width:100%}
}
#edit-tone .tune-choices label span::before{
  content:"";width:15px;height:15px;border-radius:50%;flex:none;
  box-shadow:inset 0 0 0 1px rgba(0,0,0,.18);
}
#edit-tone .tune-choices label:has(input[value="paper"]) span::before{background:#c8502e}
#edit-tone .tune-choices label:has(input[value="brand"]) span::before{background:#1f6f5c}
#edit-tone .tune-choices label:has(input[value="ink"]) span::before{background:#2b2620}
`

function Demo() {
  const [layout, setLayout] = useState<"wide" | "side">("wide")
  const [dark, setDark] = useState(false)
  const [pos, setPos] = useState(50)
  const [tuning, setTuning] = useState<Tuning>({})
  const [previewBend, setPreviewBend] = useState<number | undefined>(undefined)
  const [highlight, setHighlight] = useState(false)
  const posRef = useRef(pos); posRef.current = pos
  const dragging = useRef(false)
  const prevBow = useRef(28)
  const seenTone = useRef(false)
  // One sweep at a time, anchored to the position where it started.
  // Changing bow/preset mid-sweep only updates the bend amount; it never
  // restarts from the mid-sweep position (which used to drift past 100%).
  const sweep = useRef<{ origin: number; raf: number; delay: number; bowAmt: number } | null>(null)
  const hlTimer = useRef(0)

  const flashLine = () => {
    setHighlight(true)
    window.clearTimeout(hlTimer.current)
    hlTimer.current = window.setTimeout(() => setHighlight(false), 650)
  }

  const cancelSweep = (restore: boolean) => {
    const s = sweep.current
    if (!s) return
    sweep.current = null
    cancelAnimationFrame(s.raf)
    window.clearTimeout(s.delay)
    setPreviewBend(undefined)
    if (restore) setPos(clampPos(s.origin))
  }

  // Bow amount / rigid-soft presets: bend only shows while moving fast, so
  // play one sweep. Colour and label changes never sweep (see below).
  useEffect(() => {
    const bowAmt = tuning.bow ?? 28
    // Tuning syncs for other fields (label/colour) can flip bow between
    // 28 and undefined; only a real amount change sweeps.
    if (bowAmt === prevBow.current) return
    prevBow.current = bowAmt
    if (sweep.current) { sweep.current.bowAmt = bowAmt; flashLine(); return }
    flashLine()
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    if (dragging.current) return
    const origin = clampPos(posRef.current)
    const DUR = 1500
    const state = { origin, raf: 0, delay: 0, bowAmt }
    sweep.current = state
    let t0 = 0
    const tick = (now: number) => {
      if (sweep.current !== state) return
      const t = Math.min(1, (now - t0) / DUR)
      const phase = Math.sin(t * Math.PI * 2)
      // Preview exaggerates the bend (capped) and holds near the peak
      // longer, so rigid vs soft reads at a glance; rigid stays 0.
      const envelope = Math.pow(Math.sin(t * Math.PI), 0.7)
      const previewAmt = Math.min(state.bowAmt * 1.35, 64)
      setPos(clampPos(origin + phase * 24))
      setPreviewBend(-Math.cos(t * Math.PI * 2) * envelope * previewAmt)
      if (t < 1) state.raf = requestAnimationFrame(tick)
      else { sweep.current = null; setPos(origin); setPreviewBend(undefined) }
    }
    state.delay = window.setTimeout(() => { t0 = performance.now(); state.raf = requestAnimationFrame(tick) }, 220)
  }, [tuning.bow])

  // Colour: instant line-colour change plus a brief thickening flash.
  // No sweep, so rapid colour clicks cannot move the seam.
  useEffect(() => {
    if (!seenTone.current) {
      seenTone.current = true
      if (tuning.tone === undefined || tuning.tone === "paper") return
    }
    flashLine()
  }, [tuning.tone])

  useEffect(() => () => { cancelSweep(false); window.clearTimeout(hlTimer.current) }, [])

  if (typeof window !== "undefined" && !(window as any).__bowSeamPreview) {
    ;(window as any).__bowSeamPreview = true
    document.getElementById("demo")?.addEventListener("md-preview", e => {
      setTuning((e as CustomEvent<Tuning>).detail ?? {})
    })
  }

  const tones: Record<string, CSSProperties> = {
    ink: { ["--md-seam-accent" as string]: "#2b2620" },
    brand: { ["--md-seam-accent" as string]: "#1f6f5c" },
    paper: { ["--md-seam-accent" as string]: "#c8502e" },
  }
  const theme = {
    ...(dark ? { "--md-seam-surface": "#23201c", "--md-seam-fg": "#f2ede4" } : {}),
    ...(tones[tuning.tone ?? ""] ?? {}),
    ...(highlight ? { "--md-seam-line-width": "5" } : {}),
  } as CSSProperties

  // User input (drag / arrow keys) always wins over a running sweep and
  // is clamped to 0–100, so the seam can never stick past an edge.
  const userSetPos = (v: number) => { cancelSweep(false); setPos(clampPos(v)) }
  const switchLayout = (next: "wide" | "side") => { cancelSweep(false); setLayout(next); setPos(50) }

  const seam = (
    <BowSeam
      before={layout === "wide" ? FOGGY : DAY}
      after={layout === "wide" ? CLEAR : NIGHT}
      value={pos}
      onChange={userSetPos}
      bow={tuning.bow}
      previewBend={previewBend}
      label={tuning.label ?? (layout === "wide" ? "拖动对比修图前后" : "拖动对比昼夜")}
      style={theme}
    />
  )

  return (
    <div style={{
      fontFamily: "inherit", maxWidth: 580, margin: "0 auto", padding: dark ? "14px 14px 10px" : "8px 4px",
      ...(dark ? { background: "#23201c", color: "#f2ede4", borderRadius: 18 } : {}),
    }}
      onPointerDownCapture={() => { dragging.current = true }}
      onPointerUpCapture={() => { dragging.current = false }}
      onPointerCancelCapture={() => { dragging.current = false }}>
      <style>{DEMO_CSS}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
        <button type="button" onClick={() => switchLayout("wide")} aria-pressed={layout === "wide"}>修图对比（宽布局）</button>
        <button type="button" onClick={() => switchLayout("side")} aria-pressed={layout === "side"}>昼夜侧栏（窄布局）</button>
        <button type="button" onClick={() => setDark(d => !d)} aria-pressed={dark}>{dark ? "浅色" : "深色换肤"}</button>
      </div>
      {layout === "wide" ? seam : (
        <div className="bow-demo-side">
          <div className="bow-demo-side__stage">{seam}</div>
          <div className="bow-demo-side__text">
            <strong>城市昼夜</strong>
            <p style={{ margin: "6px 0", fontSize: 14, lineHeight: 1.6 }}>
              同一排楼的昼夜对照，放在文章侧栏里。拖动分隔线，快速拖时线会弯，松手弹直。
            </p>
            <p aria-live="polite" style={{ fontSize: 14 }}>分隔位置：{Math.round(pos)}%</p>
          </div>
        </div>
      )}
      {layout === "wide" && (
        <p aria-live="polite" style={{ textAlign: "center", margin: "8px 0 0", fontSize: 14 }}>
          分隔位置：{Math.round(pos)}%（拖动或方向键，快速拖动看线弯曲）
        </p>
      )}
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
