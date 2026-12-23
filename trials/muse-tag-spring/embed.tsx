import { createRoot, type Root } from "react-dom/client"
import { TagSpring, type TagSpringProps } from "./TagSpring"

class TagSpringElement extends HTMLElement {
  static observedAttributes = ["data-props", "label", "placeholder", "max-tags", "tone"]
  private root?: Root
  private resetKey = 0

  private props(): Partial<TagSpringProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderTags() }
  attributeChangedCallback() { this.renderTags() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  replay() { this.resetKey++; this.renderTags() }
  private renderTags() {
    if (!this.root) return
    const p = this.props()
    const maxAttr = Number(this.getAttribute("max-tags"))
    this.root.render(
      <TagSpring
        key={this.resetKey}
        defaultValue={Array.isArray(p.defaultValue) ? p.defaultValue
          : Array.isArray(p.value) ? p.value : []}
        maxTags={typeof p.maxTags === "number" ? p.maxTags : maxAttr > 0 ? maxAttr : undefined}
        placeholder={typeof p.placeholder === "string" ? p.placeholder
          : this.getAttribute("placeholder") || undefined}
        label={typeof p.label === "string" ? p.label
          : this.getAttribute("label") || undefined}
        disabled={p.disabled}
        tone={p.tone === "ink" || p.tone === "pine" ? p.tone : this.getAttribute("tone") === "ink" || this.getAttribute("tone") === "pine" ? this.getAttribute("tone") as "ink" | "pine" : "clay"}
        onChange={tags =>
          this.dispatchEvent(new CustomEvent("tag-spring-change", { bubbles: true, detail: { tags } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-tag-spring")) customElements.define("md-muse-tag-spring", TagSpringElement)
