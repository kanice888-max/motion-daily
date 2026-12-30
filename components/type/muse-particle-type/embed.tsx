import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import { ParticleType, type ParticleTypeScheme } from "./ParticleType"

/**
 * <md-muse-particle-type text="抬头就有整片星空" scheme="star"></md-muse-particle-type>
 * Props via attributes or data-props JSON / setProps():
 * text, scatter, spring, dotSize, height, scheme, label.
 * Call el.burst() to scatter from the centre; listen for
 * `particle-burst` (detail: { x, y }).
 */
const SCHEMES: ParticleTypeScheme[] = ["star", "ink", "moss"]

class ParticleTypeElement extends HTMLElement {
  static observedAttributes = ["data-props", "text", "scatter", "spring", "dot-size", "height", "scheme", "label", "intro-burst"]
  private root?: Root
  private propsValue: Record<string, unknown> = {}
  private burstCount = 0
  private lastFlight = ""

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderType() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    this.renderType()
  }
  burst() {
    this.burstCount += 1
    this.renderType()
  }
  replay() { this.burst() }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderType() }
  attributeChangedCallback() { this.renderType() }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }

  private num(p: Record<string, unknown>, key: string, attr: string, fallback: number) {
    const raw = typeof p[key] === "number" ? p[key] : Number(this.getAttribute(attr))
    return Number.isFinite(raw) && raw > 0 ? raw : fallback
  }

  private renderType() {
    if (!this.root) return
    const p = this.parsed()
    const text = typeof p.text === "string" ? p.text : this.getAttribute("text") || ""
    if (!text) return
    const schemeRaw = typeof p.scheme === "string" ? p.scheme : this.getAttribute("scheme")
    const scheme = SCHEMES.includes(schemeRaw as ParticleTypeScheme)
      ? (schemeRaw as ParticleTypeScheme)
      : "star"
    const scatter = this.num(p, "scatter", "scatter", 92)
    const spring = this.num(p, "spring", "spring", 5)
    // Scatter / spring only show mid-flight: burst once so tuning is visible.
    const flight = `${scatter}/${spring}`
    if (this.lastFlight && flight !== this.lastFlight) this.burstCount += 1
    this.lastFlight = flight
    const vars: Record<string, string> = {}
    for (let i = 0; i < this.style.length; i++) {
      const name = this.style[i]
      if (name.startsWith("--md-pt-")) vars[name] = this.style.getPropertyValue(name)
    }
    this.root.render(
      <ParticleType
        text={text}
        scatter={scatter}
        spring={spring}
        dotSize={this.num(p, "dotSize", "dot-size", 1.6)}
        height={this.num(p, "height", "height", 160)}
        scheme={scheme}
        introBurst={p.introBurst === true || this.getAttribute("intro-burst") === "true"}
        burstKey={this.burstCount}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        style={vars as CSSProperties}
        onBurst={origin =>
          this.dispatchEvent(new CustomEvent("particle-burst", {
            bubbles: true, detail: origin,
          }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-particle-type")) {
  customElements.define("md-muse-particle-type", ParticleTypeElement)
}
