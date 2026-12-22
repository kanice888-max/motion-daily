# Proof Lens · 2026-12-22 Dot 创意探索
图像调色局部校对：把可移动的透镜滑过同一张图像，透镜内显示原始色彩，外部保持校色结果。

## 操作
拖动圆形透镜比较图像；方向键移动，切换镜头尺寸。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/focus-and-selection](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { ProofLens } from "./ProofLens"
<ProofLens />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-proof-lens></md-dot-proof-lens>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
初稿山形图与旧作 Frame Shift 视觉过近，改为全新手写几何建筑静物与花器，两个颜色版本共享相同图形坐标；触屏拖动后立即扩大半径也能可靠触发。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　保留同一原画冷暖局部比较；让画面边缘直接承担操作区域，镜圈承担反馈。
- **实际差距**　原来的 COLOUR PROOF、GRADE 02 和移动说明重复，额外板框缩小图像。
- **修改与复测**　移除头部、叠层标签、帮助文字和外框；底部只留下两个色相标记和镜圈尺寸操作。缩小屏幕时尺寸按钮自然换行。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
