import {createRoot, type Root} from "react-dom/client"
import {SplitBar, type SplitPerson} from "./SplitBar"

// HTML demo data lives here, not in the component. Hosts can override it
// with a `people` attribute containing a JSON array of SplitPerson.
const EMBED_PEOPLE: SplitPerson[] = [
  {id: "me", name: "我", color: "#2f9e6e"},
  {id: "lin", name: "林小满", color: "#d98a1f"},
  {id: "zhe", name: "周哲", color: "#5b83d6"},
]

function parsePeople(raw: string | null): SplitPerson[] {
  if (!raw) return EMBED_PEOPLE
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      const people = parsed.filter(
        (p): p is SplitPerson =>
          p && typeof p.id === "string" && typeof p.name === "string" && typeof p.color === "string",
      )
      if (people.length >= 2) return people
    }
  } catch {
    /* fall through to demo people */
  }
  return EMBED_PEOPLE
}

function positiveNumber(raw: string | null): number | undefined {
  const value = Number(raw)
  return Number.isFinite(value) && value > 0 ? value : undefined
}

class SplitBarElement extends HTMLElement {
  static observedAttributes = ["title", "total", "people", "min", "step"]
  private root?: Root
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderBar()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderBar()
  }
  private renderBar() {
    this.root?.render(
      <SplitBar
        title={this.getAttribute("title") ?? undefined}
        total={positiveNumber(this.getAttribute("total"))}
        people={parsePeople(this.getAttribute("people"))}
        min={positiveNumber(this.getAttribute("min"))}
        step={positiveNumber(this.getAttribute("step"))}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("split-bar-change", {detail: change, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-split-bar")) customElements.define("md-muse-split-bar", SplitBarElement)
