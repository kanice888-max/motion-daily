import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import {
  StatusGlyph,
  type StatusGlyphScheme,
  type StatusGlyphStatus,
} from "./StatusGlyph"

/**
 * <md-muse-status-glyph status="working" progress="62" size="32"></md-muse-status-glyph>
 * Props via attributes or data-props JSON / setProps():
 * status, progress (0–100), size, strokeWidth, scheme, duration, label, decorative.
 * Listen for `status-glyph-settle` (detail: { status }).
 * replay() re-runs the morph from the queued shape into the current status.
 */
const STATUSES: StatusGlyphStatus[] = ["queued", "working", "done", "error", "paused"]
const SCHEMES: StatusGlyphScheme[] = ["signal", "mono", "soft"]

class StatusGlyphElement extends HTMLElement {
  static observedAttributes = ["data-props", "status", "progress", "size", "scheme", "label"]
  private root?: Root
  private propsValue: Record<string, unknown> = {}
  private overrideStatus?: StatusGlyphStatus
  private replayTimer = 0

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderGlyph() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    this.renderGlyph()
  }
  replay() {
    window.clearTimeout(this.replayTimer)
    this.overrideStatus = "queued"
    this.renderGlyph()
    this.replayTimer = window.setTimeout(() => {
      this.overrideStatus = undefined
      this.renderGlyph()
    }, 90)
  }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderGlyph() }
  attributeChangedCallback() { this.renderGlyph() }
  disconnectedCallback() {
    window.clearTimeout(this.replayTimer)
    this.root?.unmount()
    this.root = undefined
  }

  private renderGlyph() {
    if (!this.root) return
    const p = this.parsed()
    const statusRaw = typeof p.status === "string" ? p.status : this.getAttribute("status")
    const status = STATUSES.includes(statusRaw as StatusGlyphStatus)
      ? (statusRaw as StatusGlyphStatus)
      : "working"
    const schemeRaw = typeof p.scheme === "string" ? p.scheme : this.getAttribute("scheme")
    const scheme = SCHEMES.includes(schemeRaw as StatusGlyphScheme)
      ? (schemeRaw as StatusGlyphScheme)
      : "signal"
    const num = (v: unknown, attr: string) => {
      if (typeof v === "number" && Number.isFinite(v)) return v
      const a = this.getAttribute(attr)
      const n = a === null ? NaN : Number(a)
      return Number.isFinite(n) ? n : undefined
    }
    const vars: Record<string, string> = {}
    for (let i = 0; i < this.style.length; i++) {
      const name = this.style[i]
      if (name.startsWith("--md-glyph-")) vars[name] = this.style.getPropertyValue(name)
    }
    this.root.render(
      <StatusGlyph
        status={this.overrideStatus ?? status}
        progress={num(p.progress, "progress") ?? (status === "working" ? 62 : undefined)}
        size={num(p.size, "size") ?? 40}
        strokeWidth={num(p.strokeWidth, "stroke-width")}
        scheme={scheme}
        duration={num(p.duration, "duration")}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        decorative={p.decorative === true}
        style={vars as CSSProperties}
        onSettle={s =>
          this.dispatchEvent(new CustomEvent("status-glyph-settle", {
            bubbles: true, detail: { status: s },
          }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-status-glyph")) {
  customElements.define("md-muse-status-glyph", StatusGlyphElement)
}
