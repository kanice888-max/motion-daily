import { createRoot, type Root } from "react-dom/client"
import { SettleButton, type SettleStatus } from "./SettleButton"

const STATUSES: SettleStatus[] = ["idle", "loading", "success", "error"]

/**
 * <md-muse-settle-button label="保存" loading-label="保存中…"
 *   success-label="已保存" error-label="保存失败，点击重试"></md-muse-settle-button>
 *
 * Drive it yourself with the `status` / `progress` attributes (or the
 * matching properties) after listening for `settle-action`. Without a
 * `status` attribute the element runs uncontrolled: the demo action
 * resolves after a short wait so the standalone preview shows the full
 * cycle. Add `manual` to disable that preview behaviour and keep the
 * button idle until you set `status`.
 */
class SettleButtonElement extends HTMLElement {
  static observedAttributes = [
    "label",
    "loading-label",
    "success-label",
    "error-label",
    "status",
    "progress",
    "size",
    "disabled",
    "full-width",
    "manual",
  ]
  private root?: Root
  private statusValue?: SettleStatus
  private progressValue?: number | null

  get status(): SettleStatus | undefined {
    return this.statusValue ?? this.attrStatus()
  }
  set status(next: SettleStatus | undefined) {
    this.statusValue = next
    this.renderButton()
  }
  get progress(): number | null | undefined {
    if (this.progressValue !== undefined) return this.progressValue
    const raw = this.getAttribute("progress")
    const parsed = raw === null ? NaN : Number(raw)
    return Number.isFinite(parsed) ? parsed : undefined
  }
  set progress(next: number | null | undefined) {
    this.progressValue = next
    this.renderButton()
  }

  private attrStatus(): SettleStatus | undefined {
    const raw = this.getAttribute("status")
    return STATUSES.includes(raw as SettleStatus) ? (raw as SettleStatus) : undefined
  }

  connectedCallback() {
    if (this.root) return
    this.root = createRoot(this)
    this.renderButton()
  }
  attributeChangedCallback() {
    this.renderButton()
  }
  disconnectedCallback() {
    this.root?.unmount()
    this.root = undefined
  }

  private renderButton() {
    if (!this.root) return
    const size = this.getAttribute("size")
    this.root.render(
      <SettleButton
        labels={{
          idle: this.getAttribute("label") || "确认",
          loading: this.getAttribute("loading-label") || undefined,
          success: this.getAttribute("success-label") || undefined,
          error: this.getAttribute("error-label") || undefined,
        }}
        status={this.status}
        progress={this.progress}
        size={size === "sm" || size === "lg" ? size : "md"}
        disabled={this.hasAttribute("disabled")}
        fullWidth={this.hasAttribute("full-width")}
        onAction={() => {
          this.dispatchEvent(new CustomEvent("settle-action", { bubbles: true }))
          if (this.status !== undefined || this.hasAttribute("manual")) return
          // Standalone preview only: a real host sets `status` itself.
          return new Promise<void>((resolve) => window.setTimeout(resolve, 1400))
        }}
        onStatusChange={(status) =>
          this.dispatchEvent(
            new CustomEvent("settle-status-change", { bubbles: true, detail: { status } }),
          )
        }
      />,
    )
  }
}

if (!customElements.get("md-muse-settle-button")) {
  customElements.define("md-muse-settle-button", SettleButtonElement)
}
