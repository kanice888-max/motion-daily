import { createRoot, type Root } from "react-dom/client"
import { WaveTrim, type WaveRange } from "./WaveTrim"

const FALLBACK = Array.from({ length: 64 }, (_, i) =>
  Math.min(1, 0.25 + Math.abs(Math.sin(i * 0.55)) * 0.55 + Math.abs(Math.sin(i * 1.9)) * 0.25))

/**
 * <md-muse-wave-trim></md-muse-wave-trim>
 * Pass peaks / value / snap / tone via the data-props JSON attribute or the
 * `props` property. Listen for `wave-trim-change` (detail.range) while
 * dragging and `wave-trim-commit` when the selection settles.
 */
class WaveTrimElement extends HTMLElement {
  static observedAttributes = ["data-props", "label", "tone", "disabled"]
  private root?: Root
  private resetKey = 0
  private propsValue: Record<string, unknown> = {}

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderWave() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    if (reset) this.resetKey++
    this.renderWave()
  }
  replay() { this.resetKey++; this.renderWave() }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderWave() }
  attributeChangedCallback() { this.renderWave() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }

  private renderWave() {
    if (!this.root) return
    const p = this.parsed()
    const peaks = Array.isArray(p.peaks) && p.peaks.length > 1
      ? (p.peaks as number[]) : FALLBACK
    const range = Array.isArray(p.value) && p.value.length === 2
      ? (p.value as WaveRange) : undefined
    const tone = p.tone === "pine" || p.tone === "ink" ? p.tone
      : this.getAttribute("tone") === "pine" || this.getAttribute("tone") === "ink"
        ? (this.getAttribute("tone") as "pine" | "ink") : "clay"
    this.root.render(
      <WaveTrim
        key={this.resetKey}
        peaks={peaks}
        defaultValue={range}
        playhead={typeof p.playhead === "number" ? p.playhead : null}
        snap={p.snap !== false}
        minSpan={typeof p.minSpan === "number" ? p.minSpan : undefined}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        disabled={p.disabled === true || this.hasAttribute("disabled")}
        tone={tone}
        onChange={(next) =>
          this.dispatchEvent(new CustomEvent("wave-trim-change", { bubbles: true, detail: { range: next } }))}
        onCommit={(next) =>
          this.dispatchEvent(new CustomEvent("wave-trim-commit", { bubbles: true, detail: { range: next } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-wave-trim")) customElements.define("md-muse-wave-trim", WaveTrimElement)
