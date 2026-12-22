# Orbit Order · 2026-12-22 Dot 创意探索
轨道上的队列可直接环形重排。拖动一个节点，其他节点保持顺序并为候选位置让位，松手完成重排。

## 操作
拖动轨道上的任意点跨越槽位；键盘选择节点后用左右键移动。

## 灵感与来源
- [https://m3.material.io/styles/motion/overview/how-it-works](https://m3.material.io/styles/motion/overview/how-it-works)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { OrbitOrder } from "./OrbitOrder"
<OrbitOrder />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-orbit-order></md-dot-orbit-order>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
将受拖节点与固定候选槽位分离，其他节点只移动到相邻候选位置；松手后恢复轨道位置，指针取消可还原原有顺序。检查实际触摸重排和键盘换位。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。
