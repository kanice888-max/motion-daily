import { createRoot, type Root } from "react-dom/client"
import { BeadCount, type BeadCountRow } from "./BeadCount"

function parseJson<T>(raw: string | null): T | undefined {
  if (!raw) return undefined
  try {
    return JSON.parse(raw) as T
  } catch {
    return undefined
  }
}

class BeadCountElement extends HTMLElement {
  static observedAttributes = ["title", "rows", "value", "beads-per-row"]
  private root?: Root
  private customRows?: BeadCountRow[]

  get rows(): BeadCountRow[] | undefined {
    return this.customRows ?? parseJson<BeadCountRow[]>(this.getAttribute("rows"))
  }
  set rows(next: BeadCountRow[]) {
    this.customRows = next
    this.renderCount()
  }

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderCount()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderCount()
  }
  private renderCount() {
    const beads = Number(this.getAttribute("beads-per-row"))
    this.root?.render(
      <BeadCount
        title={this.getAttribute("title") ?? undefined}
        rows={this.rows}
        beadsPerRow={Number.isFinite(beads) && beads > 0 ? beads : undefined}
        defaultValue={parseJson<number[]>(this.getAttribute("value"))}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("bead-count-change", { detail: change, bubbles: true }))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-bead-count")) customElements.define("md-muse-bead-count", BeadCountElement)
