import { createRoot, type Root } from "react-dom/client"
import { CaptionTrack, type CaptionLine, type CaptionTrackProps } from "./CaptionTrack"

const FALLBACK: CaptionLine[] = [
  { id: "l1", start: 0, end: 4, speaker: "讲者", text: "今晚我们从一颗虚构的行星讲起，它叫雾屿星。" },
  { id: "l2", start: 4, end: 8, speaker: "讲者", text: "它的云层常年不散，地面的人从没见过完整的星空。" },
  { id: "l3", start: 8, end: 12, speaker: "讲者", text: "于是他们把望远镜架到云层之上的高塔顶端。" },
  { id: "l4", start: 12, end: 16, speaker: "讲者", text: "第一张照片传回来时，整个观测站都安静了。" },
  { id: "l5", start: 16, end: 20, speaker: "讲者", text: "星星原来不是贴在天上的亮点，而是有远有近的光。" },
  { id: "l6", start: 20, end: 24, speaker: "讲者", text: "这节课的作业，是画出你心里的那片星空。" },
]

class CaptionTrackElement extends HTMLElement {
  static observedAttributes = ["data-props", "speed", "tone"]
  private root?: Root
  private props(): Partial<CaptionTrackProps> {
    try { return JSON.parse(this.getAttribute("data-props") || "{}") } catch { return {} }
  }
  connectedCallback() { this.root ??= createRoot(this); this.renderTrack() }
  attributeChangedCallback() { this.renderTrack() }
  disconnectedCallback() { this.root?.unmount(); this.root = undefined }
  private renderTrack() {
    if (!this.root) return
    const p = this.props()
    const speed = typeof p.speed === "number" ? p.speed
      : this.getAttribute("speed") != null ? Number(this.getAttribute("speed")) : undefined
    this.root.render(
      <CaptionTrack
        lines={Array.isArray(p.lines) && p.lines.length ? p.lines : FALLBACK}
        duration={p.duration}
        speed={speed}
        tone={p.tone ?? (this.getAttribute("tone") as CaptionTrackProps["tone"]) ?? undefined}
        onSeek={seconds => this.dispatchEvent(
          new CustomEvent("caption-track-seek", { bubbles: true, detail: { seconds } }))}
        onActiveChange={id => this.dispatchEvent(
          new CustomEvent("caption-track-active", { bubbles: true, detail: { id } }))}
      />,
    )
  }
}
if (!customElements.get("md-muse-caption-track")) {
  customElements.define("md-muse-caption-track", CaptionTrackElement)
}
