import { createRoot, type Root } from "react-dom/client"
import { SpineIndex, type SpineItem } from "./SpineIndex"

const FALLBACK_ITEMS: SpineItem[] = [
  { id: "overview", label: "Overview", weight: 220, meta: "220 w", content: "Quick summary of the page structure and key goals." },
  { id: "architecture", label: "Architecture", weight: 980, meta: "980 w", content: "Data flow, state boundaries, and reusable primitives." },
  { id: "api", label: "API Reference", weight: 1240, meta: "1.2k w", content: "Props, events, CSS variables, and integration snippets." },
  { id: "faq", label: "FAQ", weight: 360, meta: "360 w", content: "Common edge cases and migration tips." },
]

function parseItems(raw: string | null): SpineItem[] {
  if (!raw) return FALLBACK_ITEMS
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) return parsed
  } catch {
    // Fallback when attribute JSON is invalid.
  }
  return FALLBACK_ITEMS
}

class SpineIndexElement extends HTMLElement {
  static observedAttributes = ["value", "progress", "hide-preview", "items", "aria-label"]
  private root?: Root
  private customItems?: SpineItem[]

  get items(): SpineItem[] {
    return this.customItems ?? parseItems(this.getAttribute("items"))
  }

  set items(next: SpineItem[]) {
    this.customItems = next
    this.renderSpine()
  }

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderSpine()
  }

  attributeChangedCallback() {
    this.renderSpine()
  }

  private renderSpine() {
    const rawProgress = Number(this.getAttribute("progress") ?? 0.35)
    this.root?.render(
      <SpineIndex
        items={this.items}
        defaultValue={this.getAttribute("value") || undefined}
        progress={Number.isFinite(rawProgress) ? rawProgress : 0}
        hidePreview={this.hasAttribute("hide-preview")}
        ariaLabel={this.getAttribute("aria-label") || "章节索引"}
        onValueChange={(id, item) => {
          this.dispatchEvent(new CustomEvent("spine-change", { detail: { id, item }, bubbles: true }))
        }}
      />,
    )
  }

  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}

if (!customElements.get("md-spine-index")) {
  customElements.define("md-spine-index", SpineIndexElement)
}
