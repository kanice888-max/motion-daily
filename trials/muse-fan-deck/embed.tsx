import { createRoot, type Root } from "react-dom/client"
import { FanDeck, type FanDeckItem, type FanDeckProps } from "./FanDeck"

const FALLBACK: FanDeckItem[] = [
  { id: "a", title: "方案 A", subtitle: "稳妥版", tone: "#c8502e" },
  { id: "b", title: "方案 B", subtitle: "大胆版", tone: "#1f6f5c" },
  { id: "c", title: "方案 C", subtitle: "极简版", tone: "#31579e" },
]

class FanDeckElement extends HTMLElement {
  static observedAttributes = ["data-props", "items", "value", "spread", "lift", "label"]
  private root?: Root
  private customItems?: FanDeckItem[]

  get items(): FanDeckItem[] { return this.customItems ?? this.parse(this.getAttribute("items")) ?? FALLBACK }
  set items(next: FanDeckItem[]) { this.customItems = next; this.renderDeck() }

  private parse(raw: string | null): FanDeckItem[] | undefined {
    if (!raw) return undefined
    try { const p = JSON.parse(raw); if (Array.isArray(p)) return p } catch { /* invalid JSON */ }
    return undefined
  }
  private props(): Partial<FanDeckProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderDeck() }
  attributeChangedCallback() { this.renderDeck() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderDeck() {
    if (!this.root) return
    const p = this.props()
    const num = (v: unknown, attr: string) =>
      typeof v === "number" ? v : Number(this.getAttribute(attr)) || undefined
    this.root.render(
      <FanDeck
        items={Array.isArray(p.items) ? p.items : this.items}
        value={typeof p.value === "string" ? p.value : this.getAttribute("value") || undefined}
        spread={num(p.spread, "spread")}
        lift={num(p.lift, "lift")}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        onChange={(id, item) =>
          this.dispatchEvent(new CustomEvent("fan-deck-change", { bubbles: true, detail: { id, item } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-fan-deck")) customElements.define("md-muse-fan-deck", FanDeckElement)
