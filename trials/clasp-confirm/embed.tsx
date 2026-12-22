import { createRoot, type Root } from "react-dom/client"
import { ClaspConfirm, type ClaspConfirmSize, type ClaspConfirmTone, type ClaspStatus } from "./ClaspConfirm"

class ClaspConfirmElement extends HTMLElement {
  static observedAttributes = [
    "label",
    "holding-label",
    "threshold-label",
    "done-label",
    "hold-duration",
    "review-duration",
    "detent-at",
    "undo-duration",
    "undo-label",
    "tone",
    "size",
    "disabled",
    "status", "pending-label", "error-label",
  ]
  private root?: Root

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderButton()
  }

  attributeChangedCallback() {
    this.renderButton()
  }

  private renderButton() {
    const undoDuration = Number(this.getAttribute("undo-duration") ?? 0)
    const holdDuration = Number(this.getAttribute("hold-duration") ?? 1100)
    const detentAt = Number(this.getAttribute("detent-at") ?? 0.72)

    this.root?.render(
      <ClaspConfirm
        label={this.getAttribute("label") || "按住确认操作"}
        holdingLabel={this.getAttribute("holding-label") || undefined}
        thresholdLabel={this.getAttribute("threshold-label") || undefined}
        doneLabel={this.getAttribute("done-label") || undefined}
        holdDuration={Number.isFinite(holdDuration) ? holdDuration : 1100}
        reviewDuration={Number(this.getAttribute("review-duration")??500)}
        detentAt={Number.isFinite(detentAt) ? detentAt : 0.72}
        undoDuration={Number.isFinite(undoDuration) ? undoDuration : 0}
        undoLabel={this.getAttribute("undo-label") || "撤销"}
        tone={(this.getAttribute("tone") || "danger") as ClaspConfirmTone}
        size={(this.getAttribute("size") || "md") as ClaspConfirmSize}
        disabled={this.hasAttribute("disabled")}
        status={(this.getAttribute("status")??"idle") as ClaspStatus}
        pendingLabel={this.getAttribute("pending-label")??undefined}
        errorLabel={this.getAttribute("error-label")??undefined}
        onConfirm={() => this.dispatchEvent(new CustomEvent("clasp-confirm", { bubbles: true }))}
        onCancel={() => this.dispatchEvent(new CustomEvent("clasp-cancel", { bubbles: true }))}
        onUndo={
          undoDuration > 0
            ? () => this.dispatchEvent(new CustomEvent("clasp-undo", { bubbles: true }))
            : undefined
        }
      />,
    )
  }

  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }
}

if (!customElements.get("md-clasp-confirm")) {
  customElements.define("md-clasp-confirm", ClaspConfirmElement)
}
