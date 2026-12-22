# Frame Shift · Dot isolated trial 002

用于预览固定图像裁切比例的组件。中心取景框平滑变形，框外暗化保持连续，构图三分线随边界变化；原图不动。此为交互预览，不含图像导出或拖动裁切功能。场景是本次手写原创 SVG。

灵感与可核实来源（非复制）：

- [Adobe Lightroom: Crop and Geometry](https://helpx.adobe.com/lightroom/desktop/edit-photos/crop-rotate-geometry.html) — 照片预览与比例、构图线的关联。
- [Apple HIG: Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) — 将互斥选项放在等宽组内。
- [Material 3: Button groups](https://m3.material.io/components/button-groups/overview) — 明确单选状态及关联的控制组。
- [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion) — 运动传递状态，支持减少动态效果。

## React + TypeScript

```tsx
import {FrameShift} from "./FrameShift"
<FrameShift initialRatio="16:9" onChange={ratio=>console.log(ratio)}/>
```

## 普通 HTML：同源嵌入

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-frame-shift ratio="4:5"></md-frame-shift>
<script>
document.querySelector('md-frame-shift').addEventListener('frame-change',event=>{
  console.log(event.detail.ratio)
})
</script>
```

将构建输出的 JS/CSS 复制到相同网站目录即可；无需 React 依赖或额外网络资源。ratio 是初始值，可选 16:9、1:1、4:5。原生单选组支持 Tab 和方向键，系统减少动态时取消过渡。

```sh
npm ci
npm run build
python -m http.server 4173 -d dist
CHROMIUM_BIN=/path/to/chromium python trials/dot-check-2/smoke.py http://127.0.0.1:4173
```
