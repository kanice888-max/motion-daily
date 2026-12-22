import {createRoot, type Root} from "react-dom/client"
import {SeatRibbon} from "./SeatRibbon"

class SeatRibbonElement extends HTMLElement {
  static observedAttributes = ["title", "cinema", "showtime", "party"]
  private root?: Root
  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderSeat()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderSeat()
  }
  private renderSeat() {
    const party = Number(this.getAttribute("party"))
    this.root?.render(
      <SeatRibbon
        title={this.getAttribute("title") ?? undefined}
        cinema={this.getAttribute("cinema") ?? undefined}
        showtime={this.getAttribute("showtime") ?? undefined}
        defaultParty={party >= 1 && party <= 6 ? party : undefined}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("seat-ribbon-change", {detail: change, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-seat-ribbon")) customElements.define("md-muse-seat-ribbon", SeatRibbonElement)
