import { createRoot, type Root } from "react-dom/client"
import { DropWell, type DropWellFile, type DropWellProps } from "./DropWell"

const FALLBACK: DropWellFile[] = [
  { name: "春季海报-终版.png", size: 4.2 * 1024 * 1024 },
  { name: "品牌手册.pdf", size: 8.6 * 1024 * 1024 },
]

class DropWellElement extends HTMLElement {
  static observedAttributes = ["data-props", "accept", "max-size", "tone"]
  private root?: Root
  private props(): Partial<DropWellProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderWell() }
  attributeChangedCallback() { this.renderWell() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderWell() {
    if (!this.root) return
    const p = this.props()
    this.root.render(
      <DropWell
        accept={p.accept ?? this.getAttribute("accept") ?? undefined}
        maxSizeMB={typeof p.maxSizeMB === "number" ? p.maxSizeMB
          : this.getAttribute("max-size") != null ? Number(this.getAttribute("max-size")) : undefined}
        maxFiles={p.maxFiles}
        duration={p.duration}
        tone={p.tone ?? (this.getAttribute("tone") as DropWellProps["tone"]) ?? undefined}
        label={p.label}
        hint={p.hint}
        initialFiles={Array.isArray(p.initialFiles) ? p.initialFiles : FALLBACK}
        onFiles={files => this.dispatchEvent(
          new CustomEvent("drop-well-files", { bubbles: true, detail: { files } }))}
        onReject={files => this.dispatchEvent(
          new CustomEvent("drop-well-reject", { bubbles: true, detail: { files } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-drop-well")) {
  customElements.define("md-muse-drop-well", DropWellElement)
}
