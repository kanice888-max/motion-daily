import { createRoot, type Root } from "react-dom/client"
import { ElasticTabs, type ElasticTabItem } from "./ElasticTabs"

/**
 * <md-muse-elastic-tabs></md-muse-elastic-tabs>
 * Pass items / value / variant / tone / duration / label via the data-props
 * JSON attribute or the `props` property. Item content may be a string.
 * Listen for `elastic-tabs-change` (detail: { value, index }).
 */
/** Shown when the host passes no items (e.g. playground field-only props). */
const FALLBACK_ITEMS: ElasticTabItem[] = [
  { id: "overview", label: "概览", content: "本月活跃成员 128 人 · 已用存储 18.4 GB" },
  { id: "members", label: "成员", badge: 12, content: "共 12 位成员，2 个邀请待接受" },
  { id: "billing", label: "账单", content: "团队版 · 年付，下次续费 2027-01-15" },
]

class ElasticTabsElement extends HTMLElement {
  static observedAttributes = ["data-props", "label", "variant", "tone"]
  private root?: Root
  private resetKey = 0
  private propsValue: Record<string, unknown> = {}

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderTabs() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    if (reset) this.resetKey++
    this.renderTabs()
  }
  replay() { this.resetKey++; this.renderTabs() }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderTabs() }
  attributeChangedCallback() { this.renderTabs() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }

  private renderTabs() {
    if (!this.root) return
    const p = this.parsed()
    const rawItems = Array.isArray(p.items) ? p.items : []
    const items: ElasticTabItem[] = rawItems
      .filter((i): i is Record<string, unknown> => !!i && typeof i === "object")
      .map((i, idx) => ({
        id: typeof i.id === "string" ? i.id : `tab-${idx}`,
        label: typeof i.label === "string" ? i.label : `页签 ${idx + 1}`,
        badge: typeof i.badge === "string" || typeof i.badge === "number" ? i.badge : undefined,
        disabled: i.disabled === true,
        content: typeof i.content === "string" ? i.content : undefined,
      }))
    const variant = p.variant === "underline" || this.getAttribute("variant") === "underline"
      ? "underline" : "pill"
    const toneRaw = typeof p.tone === "string" ? p.tone : this.getAttribute("tone")
    const tone = toneRaw === "pine" || toneRaw === "ink" ? toneRaw : "clay"
    this.root.render(
      <ElasticTabs
        key={this.resetKey}
        items={items.length ? items : FALLBACK_ITEMS}
        defaultValue={typeof p.value === "string" ? p.value : undefined}
        variant={variant}
        tone={tone}
        duration={typeof p.duration === "number" ? p.duration : undefined}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        onChange={(value, index) =>
          this.dispatchEvent(new CustomEvent("elastic-tabs-change", {
            bubbles: true, detail: { value, index },
          }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-elastic-tabs")) {
  customElements.define("md-muse-elastic-tabs", ElasticTabsElement)
}
