import { FanPick, type FanPickItem } from "./FanPick"

const settings = {"scheme":"slate","spread":12,"size":"comfortable"} as const

const courses: FanPickItem[] = [
  { id: "sketch", title: "速写入门", meta: "12 节 · 零基础", from: "#d9b87f", to: "#8a5f2c" },
  { id: "color", title: "色彩构成", meta: "9 节 · 进阶", from: "#c77f9e", to: "#732f4d" },
  { id: "type", title: "字体排印", meta: "10 节 · 进阶", from: "#7f9ec7", to: "#2f4d73" },
  { id: "photo", title: "手机摄影", meta: "8 节 · 零基础", from: "#7fc7b4", to: "#2f7361" },
]

export default function Example() {
  return (
    <FanPick
      {...settings}
      items={courses}
      defaultValue="color"
      label="选择课程封面"
      onChange={(id, index) => console.log("picked", id, index)}
    />
  )
}
