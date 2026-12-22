import {createRoot, type Root} from "react-dom/client"
import {SeatRibbon, type SeatRibbonRow} from "./SeatRibbon"

class SeatRibbonElement extends HTMLElement {
  static observedAttributes = [
    "title", "venue", "cinema", "showtime", "party", "max-party",
    "sold-out", "screen-label", "rows", "taken",
    "seat-unit", "row-unit", "currency", "hold-seconds",
  ]
  private root?: Root
  private rowsProp?: SeatRibbonRow[]
  private takenProp?: string[]

  /** Seat map data as a property (preferred over the JSON `rows` attribute). */
  set rows(value: SeatRibbonRow[] | undefined) {
    this.rowsProp = value
    this.renderSeat()
  }
  get rows() {
    return this.rowsProp
  }
  set takenSeats(value: string[] | undefined) {
    this.takenProp = value
    this.renderSeat()
  }
  get takenSeats() {
    return this.takenProp
  }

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
  private rowsFromAttribute(): SeatRibbonRow[] | undefined {
    const raw = this.getAttribute("rows")
    if (!raw) return undefined
    try {
      const parsed: unknown = JSON.parse(raw)
      return Array.isArray(parsed) ? (parsed as SeatRibbonRow[]) : undefined
    } catch {
      return undefined
    }
  }
  private renderSeat() {
    const party = Number(this.getAttribute("party"))
    const maxParty = Number(this.getAttribute("max-party"))
    const takenAttr = this.getAttribute("taken")
    this.root?.render(
      <SeatRibbon
        title={this.getAttribute("title") ?? undefined}
        venue={this.getAttribute("venue") ?? undefined}
        cinema={this.getAttribute("cinema") ?? undefined}
        showtime={this.getAttribute("showtime") ?? undefined}
        rows={this.rowsProp ?? this.rowsFromAttribute()}
        takenSeats={
          this.takenProp ??
          (takenAttr ? takenAttr.split(",").map(s => s.trim()).filter(Boolean) : undefined)
        }
        defaultParty={party >= 1 ? party : undefined}
        maxParty={maxParty >= 1 ? maxParty : undefined}
        soldOut={this.hasAttribute("sold-out") && this.getAttribute("sold-out") !== "false"}
        screenLabel={this.getAttribute("screen-label") ?? undefined}
        seatUnit={this.getAttribute("seat-unit") ?? undefined}
        rowUnit={this.getAttribute("row-unit") ?? undefined}
        currency={this.getAttribute("currency") ?? undefined}
        holdSeconds={Number(this.getAttribute("hold-seconds")) >= 0 && this.hasAttribute("hold-seconds")
          ? Number(this.getAttribute("hold-seconds"))
          : undefined}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("seat-ribbon-change", {detail: change, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-seat-ribbon")) customElements.define("md-muse-seat-ribbon", SeatRibbonElement)
