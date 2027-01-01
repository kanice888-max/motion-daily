import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import {
  FanPick,
  type FanPickItem,
  type FanPickScheme,
} from "./FanPick"

/**
 * <md-muse-fan-pick data-props='{"items":[...],"value":"dusk"}'></md-muse-fan-pick>
 * Props via data-props JSON / setProps(): items, value, spread, scheme,
 * size, expanded, label.
 * Listen for `fan-change` (detail: { id, index }).
 * Call el.replay() to open the fan and move to the next card.
 */
const SCHEMES: FanPickScheme[] = ["slate", "ink", "moss"]

class FanPickElement extends HTMLElement {
  static observedAttributes = ["data-props"]
  private root?: Root
  private propsValue: Record<string, unknown> = {}
  private cachedItems: FanPickItem[] = []
  private cachedLabel: string | undefined
  private picked: string | null = null
  private lastPropsValue: string | null = null
  private forceOpen = false
  private lastSpread: number | null = null
  private openTimer: number | undefined

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) {
    this.propsValue = next ?? {}
    this.renderFan()
  }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    this.renderFan()
  }
  replay() {
    if (this.cachedItems.length === 0) return
    const index = Math.max(
      0,
      this.cachedItems.findIndex(item => item.id === this.picked),
    )
    this.picked = this.cachedItems[(index + 1) % this.cachedItems.length].id
    this.openBriefly()
    this.renderFan()
  }

  private openBriefly() {
    this.forceOpen = true
    window.clearTimeout(this.openTimer)
    this.openTimer = window.setTimeout(() => {
      this.forceOpen = false
      this.renderFan()
    }, 2400)
  }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderFan() }
  attributeChangedCallback() { this.renderFan() }
  disconnectedCallback() {
    window.clearTimeout(this.openTimer)
    this.root?.unmount()
    this.root = undefined
  }

  private renderFan() {
    if (!this.root) return
    const p = this.parsed()
    // Tuning panels may replace data-props with tuning fields only; keep
    // the last real items so the fan never empties.
    if (Array.isArray(p.items) && p.items.length > 0) {
      this.cachedItems = p.items as FanPickItem[]
    }
    if (typeof p.label === "string") this.cachedLabel = p.label
    if (this.cachedItems.length === 0) return
    const spread = typeof p.spread === "number" && p.spread > 0 ? p.spread : 12
    // Spread only shows while open: open the fan so tuning is visible.
    if (this.lastSpread !== null && spread !== this.lastSpread) this.openBriefly()
    this.lastSpread = spread
    // Adopt the host value only when it actually changes; tuning panels
    // re-send props on every edit and must not undo the user's pick.
    const propsValue = typeof p.value === "string" ? p.value : null
    if (!this.picked || (propsValue && propsValue !== this.lastPropsValue && this.lastPropsValue !== null)) {
      this.picked = propsValue ?? this.cachedItems[0].id
    }
    this.lastPropsValue = propsValue
    const vars: Record<string, string> = {}
    const computed = getComputedStyle(this)
    for (const name of [
      "--md-fp-surface", "--md-fp-ink", "--md-fp-muted", "--md-fp-border",
      "--md-fp-accent", "--md-fp-radius", "--md-fp-card-w",
    ]) {
      const value = computed.getPropertyValue(name).trim()
      if (value) vars[name] = value
    }
    this.root.render(
      <FanPick
        items={this.cachedItems}
        value={this.picked}
        onChange={(id, index) => {
          this.picked = id
          queueMicrotask(() => this.renderFan())
          this.dispatchEvent(
            new CustomEvent("fan-change", { bubbles: true, detail: { id, index } }),
          )
        }}
        spread={spread}
        scheme={SCHEMES.includes(p.scheme as FanPickScheme) ? (p.scheme as FanPickScheme) : "slate"}
        size={p.size === "compact" ? "compact" : "comfortable"}
        expanded={this.forceOpen || p.expanded === true ? true : undefined}
        label={this.cachedLabel}
        style={vars as CSSProperties}
      />,
    )
  }
}
if (!customElements.get("md-muse-fan-pick")) {
  customElements.define("md-muse-fan-pick", FanPickElement)
}
