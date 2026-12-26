import { createRoot, type Root } from "react-dom/client"
import { FoldTide, type FoldTideItem, type FoldTideProps } from "./FoldTide"

const FALLBACK: FoldTideItem[] = [
  { id: "a", title: "忘记密码了，怎么重置？", body: "在登录页点「忘记密码」，重置链接会发到注册邮箱，30 分钟内有效。" },
  { id: "b", title: "发票抬头写错了能改吗？", body: "开票后 7 天内可在账单页自助修改，旧发票自动作废。" },
  { id: "c", title: "数据可以导出成什么格式？", body: "支持 CSV 和 JSON，在设置 → 数据导出里打包下载。" },
]

class FoldTideElement extends HTMLElement {
  static observedAttributes = ["data-props", "duration", "tone", "exclusive"]
  private root?: Root
  private props(): Partial<FoldTideProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderFold() }
  attributeChangedCallback() { this.renderFold() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderFold() {
    if (!this.root) return
    const p = this.props()
    const duration = typeof p.duration === "number" ? p.duration
      : this.getAttribute("duration") != null ? Number(this.getAttribute("duration")) : undefined
    const exclusive = typeof p.exclusive === "boolean" ? p.exclusive
      : typeof p.exclusive === "string" ? p.exclusive !== "false"
      : this.getAttribute("exclusive") != null ? this.getAttribute("exclusive") !== "false" : undefined
    this.root.render(
      <FoldTide
        items={Array.isArray(p.items) && p.items.length ? p.items : FALLBACK}
        defaultOpenIds={p.defaultOpenIds}
        exclusive={exclusive}
        duration={duration}
        tone={p.tone ?? (this.getAttribute("tone") as FoldTideProps["tone"]) ?? undefined}
        label={p.label}
        onOpenChange={openIds => this.dispatchEvent(
          new CustomEvent("fold-tide-change", { bubbles: true, detail: { openIds } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-fold-tide")) {
  customElements.define("md-muse-fold-tide", FoldTideElement)
}
