import { createRoot, type Root } from "react-dom/client"
import { LaneScrub, type LaneScrubFrame } from "./LaneScrub"

const FALLBACK: LaneScrubFrame[] = [
  { id: "a", time: 0, label: "开始", hue: 205 },
  { id: "b", time: 30, label: "中段", hue: 160 },
  { id: "c", time: 65, label: "结尾", hue: 24 },
]

function parseFrames(raw: string | null): LaneScrubFrame[] {
  if (!raw) return FALLBACK
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // Fallback when attribute JSON is invalid.
  }
  return FALLBACK
}

class LaneScrubElement extends HTMLElement {
  static observedAttributes = ["frames", "duration", "value", "label"]
  private root?: Root
  private customFrames?: LaneScrubFrame[]

  get frames(): LaneScrubFrame[] {
    return this.customFrames ?? parseFrames(this.getAttribute("frames"))
  }
  set frames(next: LaneScrubFrame[]) {
    this.customFrames = next
    this.renderScrub()
  }

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderScrub()
  }
  attributeChangedCallback() {
    this.renderScrub()
  }
  private renderScrub() {
    const duration = Number(this.getAttribute("duration") ?? 90)
    const value = Number(this.getAttribute("value") ?? 0)
    this.root?.render(
      <LaneScrub
        frames={this.frames}
        duration={Number.isFinite(duration) && duration > 0 ? duration : 90}
        defaultValue={Number.isFinite(value) ? value : 0}
        label={this.getAttribute("label") || undefined}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("lane-scrub-change", { bubbles: true, detail: change }))
        }
        onScrubEnd={time =>
          this.dispatchEvent(new CustomEvent("lane-scrub-end", { bubbles: true, detail: { time } }))
        }
      />,
    )
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}

if (!customElements.get("md-muse-lane-scrub")) {
  customElements.define("md-muse-lane-scrub", LaneScrubElement)
}
