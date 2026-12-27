import { CaptionTrack } from "./CaptionTrack"

const content = [
  { id: "l1", start: 0, end: 4, speaker: "讲者", text: "今晚我们从一颗虚构的行星讲起，它叫雾屿星。" },
  { id: "l2", start: 4, end: 8, speaker: "讲者", text: "它的云层常年不散，地面的人从没见过完整的星空。" },
  { id: "l3", start: 8, end: 12, speaker: "讲者", text: "于是他们把望远镜架到云层之上的高塔顶端。" },
  { id: "l4", start: 12, end: 16, speaker: "讲者", text: "第一张照片传回来时，整个观测站都安静了。" },
  { id: "l5", start: 16, end: 20, speaker: "讲者", text: "星星原来不是贴在天上的亮点，而是有远有近的光。" },
  { id: "l6", start: 20, end: 24, speaker: "讲者", text: "这节课的作业，是画出你心里的那片星空。" },
] as const

const settings = {"speed":1,"tone":"paper"} as const

export default function Example() {
  return <CaptionTrack {...settings} lines={[...content]} />
}
