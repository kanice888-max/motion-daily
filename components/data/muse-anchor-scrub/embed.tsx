import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import { AnchorScrub, type AnchorScrubPoint } from "./AnchorScrub"

/**
 * <md-muse-anchor-scrub></md-muse-anchor-scrub>
 * Pass points / title / unit / tone / curve / fill / height via the
 * data-props JSON attribute or the `props` property.
 * Listen for `anchor-scrub-change` (detail: { index, point }) and
 * `anchor-scrub-pin` (detail: { pinnedIndex }).
 */
/** Shown when the host passes no points (e.g. playground field-only props). */
const FALLBACK_POINTS: AnchorScrubPoint[] = [
  { label: "周一", value: 42 },
  { label: "周二", value: 55 },
  { label: "周三", value: 48 },
  { label: "周四", value: 67 },
  { label: "周五", value: 74 },
  { label: "周六", value: 96 },
  { label: "今日", value: 83 },
]

class AnchorScrubElement extends HTMLElement {
  static observedAttributes = ["data-props", "title", "tone", "curve"]
  private root?: Root
  private resetKey = 0
  private propsValue: Record<string, unknown> = {}

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderScrub() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    if (reset) this.resetKey++
    this.renderScrub()
  }
  replay() { this.resetKey++; this.renderScrub() }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderScrub() }
  attributeChangedCallback() { this.renderScrub() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }

  private renderScrub() {
    if (!this.root) return
    const p = this.parsed()
    // An explicit empty array means "no data yet" and must stay empty;
    // only a missing points prop gets the playground fallback series.
    const hasPoints = Array.isArray(p.points)
    const raw = hasPoints ? (p.points as unknown[]) : []
    const points: AnchorScrubPoint[] = raw
      .filter((i): i is Record<string, unknown> => !!i && typeof i === "object")
      .map((i, idx) => ({
        label: typeof i.label === "string" ? i.label : `${idx + 1}`,
        value: typeof i.value === "number" && Number.isFinite(i.value) ? i.value : 0,
      }))
    // Forward --md-scrub-* variables set on the host element; the
    // component's own defaults would otherwise shadow inherited values.
    const vars: Record<string, string> = {}
    for (let i = 0; i < this.style.length; i++) {
      const name = this.style[i]
      if (name.startsWith("--md-scrub-")) vars[name] = this.style.getPropertyValue(name)
    }
    const toneRaw = typeof p.tone === "string" ? p.tone : this.getAttribute("tone")
    const tone = toneRaw === "iris" || toneRaw === "amber" ? toneRaw : "teal"
    const curveRaw = typeof p.curve === "string" ? p.curve : this.getAttribute("curve")
    this.root.render(
      <AnchorScrub
        key={this.resetKey}
        points={hasPoints ? points : FALLBACK_POINTS}
        title={typeof p.title === "string" ? p.title : this.getAttribute("title") || "本周阅读"}
        unit={typeof p.unit === "string" ? p.unit : hasPoints ? undefined : "分钟"}
        style={vars as CSSProperties}
        tone={tone}
        curve={curveRaw === "linear" ? "linear" : "smooth"}
        fill={p.fill === "off" || p.fill === false ? false : true}
        height={typeof p.height === "number" ? p.height : undefined}
        defaultValue={typeof p.defaultValue === "number" ? p.defaultValue : undefined}
        label={typeof p.label === "string" ? p.label : undefined}
        onScrub={(index, point) =>
          this.dispatchEvent(new CustomEvent("anchor-scrub-change", {
            bubbles: true, detail: { index, point },
          }))}
        onPinChange={pinnedIndex =>
          this.dispatchEvent(new CustomEvent("anchor-scrub-pin", {
            bubbles: true, detail: { pinnedIndex },
          }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-anchor-scrub")) {
  customElements.define("md-muse-anchor-scrub", AnchorScrubElement)
}
