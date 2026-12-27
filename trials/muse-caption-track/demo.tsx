import { createRoot } from "react-dom/client"
import { useEffect, useRef, useState, type CSSProperties } from "react"
import { CaptionTrack, type CaptionLine, type CaptionTrackProps } from "./CaptionTrack"

type Tuning = Partial<CaptionTrackProps>

const LECTURE: CaptionLine[] = [
  { id: "l1", start: 0, end: 4, speaker: "讲者", text: "今晚我们从一颗虚构的行星讲起，它叫雾屿星。" },
  { id: "l2", start: 4, end: 8, speaker: "讲者", text: "它的云层常年不散，地面的人从没见过完整的星空。" },
  { id: "l3", start: 8, end: 12, speaker: "讲者", text: "于是他们把望远镜架到云层之上的高塔顶端。" },
  { id: "l4", start: 12, end: 16, speaker: "讲者", text: "第一张照片传回来时，整个观测站都安静了。" },
  { id: "l5", start: 16, end: 20, speaker: "讲者", text: "星星原来不是贴在天上的亮点，而是有远有近的光。" },
  { id: "l6", start: 20, end: 24, speaker: "讲者", text: "这节课的作业，是画出你心里的那片星空。" },
]
const PODCAST: CaptionLine[] = [
  { id: "p1", start: 0, end: 4, speaker: "主持", text: "欢迎来到虚构的《湖边电台》，今天聊聊手冲咖啡。" },
  { id: "p2", start: 4, end: 8, speaker: "嘉宾", text: "我开店十年，最常被问的是水温到底多少合适。" },
  { id: "p3", start: 8, end: 12, speaker: "嘉宾", text: "其实先别纠结数字，把注水节奏稳下来更重要。" },
  { id: "p4", start: 12, end: 16, speaker: "主持", text: "那新手第一套器具，你会推荐怎么配？" },
  { id: "p5", start: 16, end: 20, speaker: "嘉宾", text: "一只手冲壶、一个滤杯、再加一台靠谱的磨豆机。" },
  { id: "p6", start: 20, end: 24, speaker: "主持", text: "好，下期我们聊聊深烘和浅烘的脾气。" },
]

function Demo({ tuning }: { tuning: Tuning }) {
  const [scene, setScene] = useState<"lecture" | "podcast">("lecture")
  const [playing, setPlaying] = useState(false)
  const previousSpeed = useRef(tuning.speed)
  useEffect(() => {
    if (previousSpeed.current !== tuning.speed && !matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true)
    previousSpeed.current = tuning.speed
  }, [tuning.speed])
  const chip = (active: boolean): CSSProperties => ({
    border: `1px solid ${active ? "#c8502e" : "rgba(128,120,108,.55)"}`,
    background: active ? "#c8502e" : "#f6f1e8", color: active ? "#fff" : "#2b2620",
    borderRadius: 999, padding: "7px 14px", cursor: "pointer", font: "500 13px inherit",
  })
  return (
    <div style={{ fontFamily: "inherit", padding: 16 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button type="button" style={chip(scene === "lecture")} onClick={() => { setScene("lecture"); setPlaying(false) }}>课程字幕</button>
        <button type="button" style={chip(scene === "podcast")} onClick={() => { setScene("podcast"); setPlaying(false) }}>播客逐字稿</button>
      </div>
      <CaptionTrack
        key={scene}
        lines={scene === "lecture" ? LECTURE : PODCAST}
        label={scene === "lecture" ? "虚构天文课字幕" : "虚构播客逐字稿"}
        speed={tuning.speed}
        tone={tuning.tone ?? (scene === "podcast" ? "ink" : "paper")}
        playing={playing}
        onPlayingChange={setPlaying}
      />
    </div>
  )
}

const mount = document.getElementById("demo")!
const root = createRoot(mount)
let edition = 0
const render = (tuning: Tuning) => root.render(<Demo key={edition} tuning={tuning} />)
mount.addEventListener("md-preview", event => {
  const update = event as CustomEvent<Tuning> & { replay?: boolean }
  if (update.replay) edition++
  render(update.detail)
})
render({})
