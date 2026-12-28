import type { CSSProperties } from "react"
import { createRoot, type Root } from "react-dom/client"
import { SettleSelect, type SettleSelectOption } from "./SettleSelect"

/**
 * <md-muse-settle-select></md-muse-settle-select>
 * Pass options / value / defaultValue / placeholder / label / tone /
 * duration / density via the data-props JSON attribute or setProps().
 * Listen for `settle-select-change` (detail: { value, option }).
 */
/** Shown when the host passes no options (e.g. playground field-only props). */
const FALLBACK_OPTIONS: SettleSelectOption[] = [
  { value: "weekly", label: "每周配送", hint: "每月 4 盒" },
  { value: "biweekly", label: "每两周配送", hint: "每月 2 盒" },
  { value: "monthly", label: "每月配送", hint: "每月 1 盒" },
  { value: "paused", label: "暂停订阅", hint: "随时可恢复" },
]

class SettleSelectElement extends HTMLElement {
  static observedAttributes = ["data-props", "label", "tone", "placeholder"]
  private root?: Root
  private resetKey = 0
  private propsValue: Record<string, unknown> = {}

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderSelect() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    if (reset) this.resetKey++
    this.renderSelect()
  }
  replay() { this.resetKey++; this.renderSelect() }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderSelect() }
  attributeChangedCallback() { this.renderSelect() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }

  private renderSelect() {
    if (!this.root) return
    const p = this.parsed()
    // An explicit empty array means "no options yet" and must stay empty;
    // only a missing options prop gets the playground fallback list.
    const hasOptions = Array.isArray(p.options)
    const raw = hasOptions ? (p.options as unknown[]) : []
    const options: SettleSelectOption[] = raw
      .filter((i): i is Record<string, unknown> => !!i && typeof i === "object")
      .map(i => ({
        value: typeof i.value === "string" ? i.value : String(i.value ?? ""),
        label: typeof i.label === "string" ? i.label : String(i.label ?? ""),
        hint: typeof i.hint === "string" ? i.hint : undefined,
        disabled: i.disabled === true,
      }))
    // Forward --md-select-* variables set on the host element; the
    // component's own defaults would otherwise shadow inherited values.
    const vars: Record<string, string> = {}
    for (let i = 0; i < this.style.length; i++) {
      const name = this.style[i]
      if (name.startsWith("--md-select-")) vars[name] = this.style.getPropertyValue(name)
    }
    const toneRaw = typeof p.tone === "string" ? p.tone : this.getAttribute("tone")
    const tone = toneRaw === "moss" || toneRaw === "plum" ? toneRaw : "indigo"
    this.root.render(
      <SettleSelect
        key={this.resetKey}
        options={hasOptions ? options : FALLBACK_OPTIONS}
        defaultValue={
          typeof p.defaultValue === "string" ? p.defaultValue
          : typeof p.value === "string" ? p.value
          : hasOptions ? undefined : "biweekly"
        }
        placeholder={
          typeof p.placeholder === "string" ? p.placeholder
          : this.getAttribute("placeholder") || undefined
        }
        label={
          typeof p.label === "string" ? p.label
          : this.getAttribute("label") || (hasOptions ? undefined : "配送频率")
        }
        disabled={p.disabled === true}
        tone={tone}
        duration={typeof p.duration === "number" ? p.duration : undefined}
        density={p.density === "compact" ? "compact" : "comfortable"}
        style={vars as CSSProperties}
        onChange={(value, option) =>
          this.dispatchEvent(new CustomEvent("settle-select-change", {
            bubbles: true, detail: { value, option },
          }))}
        onOpenChange={open =>
          this.dispatchEvent(new CustomEvent("settle-select-open", {
            bubbles: true, detail: { open },
          }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-settle-select")) {
  customElements.define("md-muse-settle-select", SettleSelectElement)
}
