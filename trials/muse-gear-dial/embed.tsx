import {createRoot, type Root} from "react-dom/client"
import {GearDial} from "./GearDial"

class GearDialElement extends HTMLElement {
  static observedAttributes = ["label", "unit", "value", "min", "max", "disabled"]
  private root?: Root
  private controlledValue?: number

  /** Controlled value as a property; the `value` attribute sets the initial value. */
  set value(next: number | undefined) {
    this.controlledValue = next
    this.renderDial()
  }
  get value() {
    return this.controlledValue
  }

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderDial()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
  attributeChangedCallback() {
    this.renderDial()
  }
  private num(name: string) {
    const raw = this.getAttribute(name)
    const parsed = raw === null ? NaN : Number(raw)
    return Number.isFinite(parsed) ? parsed : undefined
  }
  private renderDial() {
    this.root?.render(
      <GearDial
        label={this.getAttribute("label") ?? undefined}
        unit={this.getAttribute("unit") ?? undefined}
        value={this.controlledValue}
        defaultValue={this.num("value")}
        min={this.num("min")}
        max={this.num("max")}
        disabled={this.hasAttribute("disabled") && this.getAttribute("disabled") !== "false"}
        onChange={change =>
          this.dispatchEvent(new CustomEvent("gear-dial-change", {detail: change, bubbles: true}))
        }
      />,
    )
  }
}
if (!customElements.get("md-muse-gear-dial")) customElements.define("md-muse-gear-dial", GearDialElement)
