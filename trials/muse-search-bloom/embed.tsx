import { createRoot, type Root } from "react-dom/client"
import { SearchBloom, type SearchBloomItem, type SearchBloomProps } from "./SearchBloom"

const FALLBACK: SearchBloomItem[] = [
  { id: "start", label: "快速开始", meta: "指南" },
  { id: "billing", label: "账单与发票", meta: "账户" },
  { id: "export", label: "导出数据", meta: "设置" },
  { id: "api", label: "API 密钥", meta: "开发" },
]

class SearchBloomElement extends HTMLElement {
  static observedAttributes = ["data-props", "duration", "tone", "placeholder"]
  private root?: Root
  private props(): Partial<SearchBloomProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderBloom() }
  attributeChangedCallback() { this.renderBloom() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderBloom() {
    if (!this.root) return
    const p = this.props()
    this.root.render(
      <SearchBloom
        suggestions={Array.isArray(p.suggestions) && p.suggestions.length ? p.suggestions : FALLBACK}
        placeholder={p.placeholder ?? this.getAttribute("placeholder") ?? undefined}
        defaultOpen={p.defaultOpen}
        duration={typeof p.duration === "number" ? p.duration
          : this.getAttribute("duration") != null ? Number(this.getAttribute("duration")) : undefined}
        tone={p.tone ?? (this.getAttribute("tone") as SearchBloomProps["tone"]) ?? undefined}
        label={p.label}
        onSearch={query => this.dispatchEvent(
          new CustomEvent("search-bloom-search", { bubbles: true, detail: { query } }))}
        onPick={item => this.dispatchEvent(
          new CustomEvent("search-bloom-pick", { bubbles: true, detail: { item } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-search-bloom")) {
  customElements.define("md-muse-search-bloom", SearchBloomElement)
}
