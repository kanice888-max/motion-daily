import { createRoot, type Root } from "react-dom/client"
import { QuietToast, type QuietToastItem } from "./QuietToast"

const FALLBACK: QuietToastItem[] = [
  { id: "saved", title: "已保存", description: "所有修改已同步", tone: "success", actionLabel: "查看" },
]

function parseItems(raw: string | null): QuietToastItem[] {
  if (!raw) return FALLBACK
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (entry): entry is QuietToastItem =>
          entry != null && typeof entry.id === "string" && typeof entry.title === "string",
      )
    }
  } catch {
    // Fallback when attribute JSON is invalid.
  }
  return FALLBACK
}

class QuietToastElement extends HTMLElement {
  static observedAttributes = ["items", "max-visible", "default-duration", "aria-label"]
  private root?: Root
  private customItems?: QuietToastItem[]

  get items(): QuietToastItem[] {
    return this.customItems ?? parseItems(this.getAttribute("items"))
  }
  set items(next: QuietToastItem[]) {
    this.customItems = next
    this.renderToasts()
  }

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderToasts()
  }
  attributeChangedCallback(name: string) {
    if (name === "items") this.customItems = undefined
    this.renderToasts()
  }
  private renderToasts() {
    const maxVisible = Number(this.getAttribute("max-visible") ?? 3)
    const defaultDuration = Number(this.getAttribute("default-duration") ?? 5200)
    this.root?.render(
      <QuietToast
        items={this.items}
        maxVisible={Number.isFinite(maxVisible) ? maxVisible : 3}
        defaultDuration={Number.isFinite(defaultDuration) ? defaultDuration : 5200}
        ariaLabel={this.getAttribute("aria-label") || undefined}
        onDismiss={(id, reason) =>
          this.dispatchEvent(new CustomEvent("quiet-toast-dismiss", { bubbles: true, detail: { id, reason } }))
        }
        onAction={id =>
          this.dispatchEvent(new CustomEvent("quiet-toast-action", { bubbles: true, detail: { id } }))
        }
      />,
    )
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}

if (!customElements.get("md-muse-quiet-toast")) {
  customElements.define("md-muse-quiet-toast", QuietToastElement)
}
