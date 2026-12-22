# Rail Atlas · 2026-12-22 Dot 创意探索
空间导航用可伸缩的连续分区保存邻接关系：沿下方轨道滑动，把焦点移向目标空间，邻区仍以窄条留在原位。

## 操作
点选或拖动底部轨道；方向键切换相邻空间。

## 灵感与来源
- [https://m3.material.io/styles/motion/transitions/applying-transitions](https://m3.material.io/styles/motion/transitions/applying-transitions)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { RailAtlas } from "./RailAtlas"
<RailAtlas />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-rail-atlas></md-dot-rail-atlas>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
窄分区在横向展开过程中保留竖排名称、序号和邻接顺序；轨道指示与选中分区同步，避免让邻区消失。移动端检查窄轨尺寸。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。
