import { createRoot, type Root } from "react-dom/client"
import { TetherTriage, type TetherItem } from "./TetherTriage"

// HTML demo data lives here, not in the component. Hosts can override it
// with an `items` attribute containing a JSON array of TetherItem.
const EMBED_ITEMS: TetherItem[] = [
  { id: "brief", title: "确认首页主视觉终稿", meta: "设计评审 · 今天 16:00 前", tag: "待确认" },
  { id: "invoice", title: "整理本月报销单据", meta: "财务 · 3 张发票待归类", tag: "行政" },
  { id: "call", title: "回电确认周四的访谈", meta: "访谈对象已回复两个时间", tag: "沟通" },
  { id: "notes", title: "把灵感碎片归到案例库", meta: "12 条截图与链接未整理", tag: "收集箱" },
]

function parseItems(raw: string | null): TetherItem[] {
  if (!raw) return EMBED_ITEMS
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed
        .filter(
          (it): it is TetherItem =>
            it && typeof it.id === "string" && typeof it.title === "string",
        )
        .map(it => ({ id: it.id, title: it.title, meta: it.meta ?? "", tag: it.tag ?? "" }))
    }
  } catch {
    /* fall through to demo items */
  }
  return EMBED_ITEMS
}

class TetherTriageElement extends HTMLElement {
  static observedAttributes = ["label", "items"]
  private root?: Root
  attributeChangedCallback() { this.renderTriage() }
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderTriage()
  }
  private renderTriage() {
    this.root?.render(
      <TetherTriage
        items={parseItems(this.getAttribute("items"))}
        label={this.getAttribute("label") || undefined}
        onDecision={decision => this.dispatchEvent(new CustomEvent("tether-decision", { detail: decision, bubbles: true }))}
        onComplete={decisions => this.dispatchEvent(new CustomEvent("tether-complete", { detail: decisions, bubbles: true }))}
        onUndo={decision => this.dispatchEvent(new CustomEvent("tether-undo", { detail: decision, bubbles: true }))}
        onReset={() => this.dispatchEvent(new CustomEvent("tether-reset", { bubbles: true }))}
      />,
    )
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}
if (!customElements.get("md-muse-tether-triage")) {
  customElements.define("md-muse-tether-triage", TetherTriageElement)
}
