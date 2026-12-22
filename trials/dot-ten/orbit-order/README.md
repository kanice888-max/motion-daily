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

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　圆形队列如实体分度盘。顺时针的槽位、金属节点和中心顺序直接表达重排。
- **实际差距**　方形背景、大量状态标签与底部编号列表重复，原来的槽位编号被节点覆盖。
- **修改与复测**　改为独立圆盘，槽位编号移到内圈，移动节点保持清晰层叠对比；顺序仅在中心显示，保留重置与键盘。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
