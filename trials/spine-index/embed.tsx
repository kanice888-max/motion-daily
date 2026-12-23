import { createRoot, type Root } from "react-dom/client"
import { SpineIndex, type SpineItem } from "./SpineIndex"

function parseItems(raw: string | null): SpineItem[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed.filter(x=>x && typeof x.id==="string" && typeof x.label==="string" && typeof x.weight==="number")
  } catch {
    // Fallback when attribute JSON is invalid.
  }
  return []
}

class SpineIndexElement extends HTMLElement {
  static observedAttributes = ["value", "progress", "hide-preview", "show-preview", "items", "aria-label", "disabled", "empty-text"]
  private root?: Root
  private customItems?: SpineItem[]
  private selected?:string

  get value(){return this.selected??this.getAttribute("value")??this.items[0]?.id??""}
  set value(id:string){this.selected=undefined;this.setAttribute("value",id);this.renderSpine()}

  get items(): SpineItem[] {
    return this.customItems ?? parseItems(this.getAttribute("items"))
  }

  set items(next: SpineItem[]) {
    this.customItems = next
    this.renderSpine()
  }

  connectedCallback() {
    if (this.root) return
    // Properties assigned before customElements.define must survive upgrade.
    for(const key of ["items","value"] as const)if(Object.prototype.hasOwnProperty.call(this,key)){const v=(this as any)[key];delete (this as any)[key];(this as any)[key]=v}
    this.root = createRoot(this)
    this.renderSpine()
  }

  attributeChangedCallback(name:string) {
    if(name==="items")this.customItems=undefined
    if(name==="value")this.selected=undefined
    this.renderSpine()
  }

  private renderSpine() {
    const rawProgress = Number(this.getAttribute("progress") ?? 0.35)
    this.root?.render(
      <SpineIndex
        items={this.items}
        value={this.value}
        disabled={this.hasAttribute("disabled")}
        emptyText={this.getAttribute("empty-text")??undefined}
        progress={Number.isFinite(rawProgress) ? rawProgress : 0}
        hidePreview={this.hasAttribute("hide-preview")||!this.hasAttribute("show-preview")}
        ariaLabel={this.getAttribute("aria-label") || "章节索引"}
        onValueChange={(id, item) => {
          if(this.dispatchEvent(new CustomEvent("spine-change", { detail: { id, item }, bubbles: true, cancelable: true }))) {this.selected=id;this.renderSpine()}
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
