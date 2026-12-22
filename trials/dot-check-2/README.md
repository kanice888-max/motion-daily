# Frame Shift · Dot instance

2026-12-22：经用户确认，原隔离试验已收录到 Dot 正式实例，旧地址与源码路径保留。 [正式演示](https://kanice888-max.github.io/motion-daily/frame-shift/)。

用于焦点锁定的构图预览。直接在图像上拖动焦点，切换比例时围绕同一个焦点重新计算裁切范围；边界限制时用虚线牵引表示焦点与裁切中心的偏移。桌面悬停比例可先显示虚线候选框，不提交变更。原图保持稳定。此为交互预览，不含图像导出功能。场景为手写原创 SVG。

灵感与可核实来源（非复制）：

- [Adobe Lightroom: Crop and Geometry](https://helpx.adobe.com/lightroom/desktop/edit-photos/crop-rotate-geometry.html) — 照片预览与比例、构图线的关联。
- [Apple HIG: Segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) — 将互斥选项放在等宽组内。
- [Material 3: Button groups](https://m3.material.io/components/button-groups/overview) — 明确单选状态及关联的控制组。
- [Apple HIG: Motion](https://developer.apple.com/design/human-interface-guidelines/motion) — 运动传递状态，支持减少动态效果。

## Design Review · revised trial

- 原版问题：只是常规比例切换加平滑过渡，不解决构图变化时主体消失的问题。
- 改进：将焦点作为固定的交互意图，改变比例时保持焦点坐标，并将裁切框限制在图像边界内。先预览候选轮廓，再确认切换；通过牵引虚线说明为何焦点无法完全居中。焦点可点击/拖拽、键盘方向键微调、Shift 加方向键快速调节、Home 或 Reset focus 恢复默认。
- 实际 Review：查看初始、悬停、拖拽至边界、确认竖幅的实测截图。第一轮发现状态标签遮挡右上角构图线，已移到画面外的工具区，再次检查角标、构图线和焦点无遮挡；加强了原画面的渐变层次。桌面与移动尺寸检查通过，比例精确、画面不变形，重复操作和减少动态模式正常。真实触屏测试发现拖动后触摸比例标签可能不触发浏览器的原生 click，已加入短距离 touch release 确认并去重事件，重新实测触屏拖动和比例选择通过。移动端 Review 后将 hover 提示替换为 tap 操作提示。
- 焦点是构图预览锚点，不是自动识别主体；具体输出尺寸为比例预设，并非图像已导出。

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

将构建输出的 JS/CSS 复制到相同网站目录即可；无需 React 依赖或额外网络资源。ratio 是初始值，可选 16:9、1:1、4:5。原生单选组支持 Tab 和方向键，焦点画布也支持键盘方向键。系统减少动态时取消过渡。

```sh
npm ci
npm run build
python -m http.server 4173 -d dist
CHROMIUM_BIN=/path/to/chromium python trials/dot-check-2/smoke.py http://127.0.0.1:4173
```

运行共享测试 `tests/trial-review.py` 可验证悬停不提交、拖动焦点、比例切换保持焦点、边界约束及键盘恢复。


### 2026-12-22 · design.md 视觉改版
- **设计取舍**：对照 Crest Slider 的位置、读数与强调色同步，参考 [Adobe Lightroom Crop and Geometry](https://helpx.adobe.com/lightroom/desktop/edit-photos/crop-rotate-geometry.html) 的可视构图框。比较原图与裁切并排的双预览、单幅大画面叠加裁切框；选择后者，焦点、候选构图及边缘约束可在一个空间内直接比较，不重复画面。
- **实际差距**：旧版缩略后大面积通用深色卡片、两行说明与状态占据可见区域，主图较小；焦点点位、裁切角和说明过多使用同一强调色。
- **修改与复测**：取消套卡，主画面扩展为独立取景器；全新手写冷蓝与橘色建筑景观提供可辨的视觉主体，橙色十字锚点和白色裁切角分层，边界提示只在约束出现时显示。将比例和像素读数收为单条控制板，仍保留 Reset focus 和可预览比例。拖动位置跟手，中断、反向、比例切换维持锚点；切换到竖幅后实际裁切比例、边界坐标正确，触摸后重置可靠。
- **验收范围**：默认态 265px 等比例对照首页样例；实际桌面 1440、移动390/320；React 详情、HTML、Docs 与普通嵌入；真实触屏、键盘、快速反向、悬停候选、松手、主题及减少动态。未验证其他浏览器或物理设备；仅是构图预览，不执行裁切导出。

回归：[`tests/design-002-005.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-002-005.py)。


### 新版 design.md 复审 · 保留单幅取景器
- **设计取舍**：第一视觉是温暖天体与深蓝建筑取景，橙色焦点、白色裁切框决定操作；图像题材自有的蓝橙关系并非站点统一配色。单幅相较双预览更适合保持构图焦点连续。
- **复测结论**：独立宿主 560、440、439、320、260px 中实际验证取景器比例、控制可读性与边界，React/HTML、触屏、键盘和减少动态反馈均保持；没有需要为差异化而修改的视觉问题，因此组件实现原样保留。

复测：[`tests/design-container-smoke.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-container-smoke.py)。实际使用 Chromium；其他浏览器和物理设备未验证。
