import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { ParticleType, type ParticleTypeScheme } from "./ParticleType"

type Tuning = {
  text?: string
  scheme?: string
  scatter?: number
  spring?: number
  dotSize?: number
  height?: number
}

const SCENES = {
  hero: {
    tab: "首页",
    eyebrow: "穹顶星图 · 观星助手",
    text: "抬头就有\n整片星空",
    scheme: "star" as ParticleTypeScheme,
    caption: "今晚 21:40 · 银河可见度优 · 移动指针划过标题，点击打散",
  },
  lost: {
    tab: "404 页面",
    eyebrow: "穹顶星图",
    text: "页面走丢了",
    scheme: "ink" as ParticleTypeScheme,
    caption: "你要找的页面不在这片星图里 · 移动指针划过标题，点击打散",
  },
  empty: {
    tab: "空状态",
    eyebrow: "我的收藏",
    text: "暂无收藏",
    scheme: "moss" as ParticleTypeScheme,
    caption: "收藏的星图会出现在这里 · 移动指针划过标题，点击打散",
  },
}

const BTN = `
.pt-demo-btn{font:inherit;font-size:13px;padding:5px 12px;border-radius:999px;border:1px solid rgba(127,140,160,.45);background:transparent;color:inherit;cursor:pointer}
.pt-demo-btn:hover{border-color:currentColor}
.pt-demo-btn[aria-pressed="true"]{font-weight:700;box-shadow:inset 0 0 0 1px currentColor}
@media (max-width:480px){.pt-demo-btn{padding:4px 9px;font-size:12px}.pt-demo-spacer{display:none}}
`

function Demo() {
  const [sceneKey, setSceneKey] = useState<keyof typeof SCENES>("hero")
  const [dark, setDark] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
  const [tuning, setTuning] = useState<Tuning>({})
  const [textOverride, setTextOverride] = useState<string | null>(null)
  const [schemeOverride, setSchemeOverride] = useState<ParticleTypeScheme | null>(null)
  const prevTuning = useRef<Tuning>({})

  useEffect(() => {
    const el = document.getElementById("demo")
    const fn = (e: Event) => {
      const next = ((e as CustomEvent<Tuning>).detail ?? {}) as Tuning
      const prev = prevTuning.current
      // Playground edits take over the words / colours until a scene switch.
      if (typeof next.text === "string" && next.text !== prev.text) setTextOverride(next.text)
      if (typeof next.scheme === "string" && next.scheme !== prev.scheme) {
        setSchemeOverride(next.scheme as ParticleTypeScheme)
      }
      // Scatter / spring only show mid-flight: fire a burst so the change is visible.
      if (
        (typeof next.scatter === "number" && next.scatter !== prev.scatter) ||
        (typeof next.spring === "number" && next.spring !== prev.spring)
      ) {
        setBurstKey(k => k + 1)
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
    setTextOverride(null)
    setSchemeOverride(null)
  }

  // Dark host: override the scoped variables instead of switching scheme.
  const theme = dark
    ? ({
        "--md-pt-surface": "#141a17",
        "--md-pt-ink": "#cfe3d4",
        "--md-pt-accent": "#e8b34b",
        "--md-pt-border": "rgba(160,190,170,.25)",
      } as CSSProperties)
    : undefined

  return (
    <div
      style={{
        fontFamily: "inherit", width: "100%", boxSizing: "border-box", minWidth: 0,
        maxWidth: 560, margin: "0 auto", padding: "18px 18px 20px", borderRadius: 18,
        background: dark ? "#101312" : "#eef0f4", color: dark ? "#e4eae6" : "#232a38",
      }}
    >
      <style>{BTN}</style>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
        {(Object.keys(SCENES) as (keyof typeof SCENES)[]).map(key => (
          <button key={key} type="button" className="pt-demo-btn" aria-pressed={sceneKey === key}
            onClick={() => switchScene(key)}>
            {SCENES[key].tab}
          </button>
        ))}
        <span className="pt-demo-spacer" style={{ flex: 1 }} />
        <button type="button" className="pt-demo-btn" onClick={() => setBurstKey(k => k + 1)}>
          打散
        </button>
        <button type="button" className="pt-demo-btn" aria-pressed={dark} onClick={() => setDark(d => !d)}>
          深色
        </button>
      </div>

      <div style={{ fontSize: 12.5, fontWeight: 700, letterSpacing: ".08em", opacity: 0.65, marginBottom: 8 }}>
        {scene.eyebrow}
      </div>
      <ParticleType
        text={textOverride ?? scene.text}
        scheme={schemeOverride ?? scene.scheme}
        scatter={typeof tuning.scatter === "number" ? tuning.scatter : 92}
        spring={typeof tuning.spring === "number" ? tuning.spring : 5}
        dotSize={typeof tuning.dotSize === "number" ? tuning.dotSize : 1.6}
        height={typeof tuning.height === "number" ? tuning.height : 160}
        burstKey={burstKey}
        style={theme}
      />
      <div style={{ fontSize: 13, opacity: 0.62, marginTop: 10 }}>{scene.caption}</div>
    </div>
  )
}

createRoot(document.getElementById("demo")!).render(<Demo />)
