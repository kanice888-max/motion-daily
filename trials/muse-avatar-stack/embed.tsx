import { createRoot, type Root } from "react-dom/client"
import { AvatarStack, type AvatarPerson, type AvatarStackProps } from "./AvatarStack"

const FALLBACK: AvatarPerson[] = [
  { id: "lin", name: "林小满", presence: "online" },
  { id: "zhou", name: "周亦舟", presence: "online" },
  { id: "chen", name: "陈景康", presence: "busy" },
  { id: "wu", name: "吴桐", presence: "away" },
  { id: "he", name: "何青禾", presence: "online" },
  { id: "su", name: "苏蔓" },
  { id: "tang", name: "唐梨" },
  { id: "gu", name: "顾遥" },
]

class AvatarStackElement extends HTMLElement {
  static observedAttributes = ["data-props", "max", "size", "overlap", "tone", "label"]
  private root?: Root

  private props(): Partial<AvatarStackProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderStack() }
  attributeChangedCallback() { this.renderStack() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderStack() {
    if (!this.root) return
    const p = this.props()
    const num = (v: unknown, attr: string) =>
      typeof v === "number" ? v : Number(this.getAttribute(attr)) || undefined
    this.root.render(
      <AvatarStack
        items={Array.isArray(p.items) && p.items.length ? p.items : FALLBACK}
        max={num(p.max, "max")}
        size={num(p.size, "size")}
        overlap={num(p.overlap, "overlap")}
        tone={p.tone ?? (this.getAttribute("tone") as AvatarStackProps["tone"]) ?? undefined}
        label={typeof p.label === "string" ? p.label : this.getAttribute("label") || undefined}
        onSelect={(id, person) =>
          this.dispatchEvent(new CustomEvent("avatar-stack-select", { bubbles: true, detail: { id, person } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-avatar-stack")) customElements.define("md-muse-avatar-stack", AvatarStackElement)
