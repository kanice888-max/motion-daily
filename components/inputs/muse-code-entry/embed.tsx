import { createRoot, type Root } from "react-dom/client"
import { CodeEntry } from "./CodeEntry"

/**
 * <md-muse-code-entry></md-muse-code-entry>
 * Pass length / value / charset / masked / tone via the data-props JSON
 * attribute or the `props` property. Listen for `code-entry-change`
 * (detail.value) and `code-entry-complete` when the code is filled.
 */
class CodeEntryElement extends HTMLElement {
  static observedAttributes = ["data-props", "label", "tone", "disabled"]
  private root?: Root
  private resetKey = 0
  private propsValue: Record<string, unknown> = {}

  get props() { return this.propsValue }
  set props(next: Record<string, unknown>) { this.propsValue = next ?? {}; this.renderCode() }
  setProps(next: Record<string, unknown>, reset = false) {
    this.propsValue = reset ? next ?? {} : { ...this.propsValue, ...next }
    if (reset) this.resetKey++
    this.renderCode()
  }
  replay() { this.resetKey++; this.renderCode() }

  private parsed(): Record<string, unknown> {
    try { return { ...JSON.parse(this.getAttribute("data-props") || "{}"), ...this.propsValue } }
    catch { return this.propsValue }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderCode() }
  attributeChangedCallback() { this.renderCode() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }

  private renderCode() {
    if (!this.root) return
    const p = this.parsed()
    const tone = p.tone === "pine" || p.tone === "ink" ? p.tone
      : this.getAttribute("tone") === "pine" || this.getAttribute("tone") === "ink"
        ? (this.getAttribute("tone") as "pine" | "ink") : "clay"
    this.root.render(
      <CodeEntry
        key={this.resetKey}
        length={typeof p.length === "number" ? p.length : undefined}
        defaultValue={typeof p.value === "string" ? p.value : undefined}
        charset={p.charset === "alphanumeric" ? "alphanumeric" : "numeric"}
        masked={p.masked === true || p.masked === "masked"}
        error={p.error === true}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        disabled={p.disabled === true || this.hasAttribute("disabled")}
        tone={tone}
        onChange={(value) =>
          this.dispatchEvent(new CustomEvent("code-entry-change", { bubbles: true, detail: { value } }))}
        onComplete={(value) =>
          this.dispatchEvent(new CustomEvent("code-entry-complete", { bubbles: true, detail: { value } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-code-entry")) customElements.define("md-muse-code-entry", CodeEntryElement)
