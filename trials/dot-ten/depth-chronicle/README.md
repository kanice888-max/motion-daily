# Depth Chronicle · 2026-12-22 Dot 创意探索
横向滚动的分层叙事：深度指针与剖面色阶跟随水平滚动，连续展示海洋光照层级并保留相邻章节预览。

## 操作
横向滚动或滑动卡片，或点击章节按钮；深度标记跟随滚动。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/scroll-views](https://developer.apple.com/design/human-interface-guidelines/scroll-views)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { DepthChronicle } from "./DepthChronicle"
<DepthChronicle />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-depth-chronicle></md-dot-depth-chronicle>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
基于实际章节偏移计算连续深度，避免章节宽度变化导致进度不同步；移动 HTML 版发现自定义元素内在宽度导致整页溢出，已将包装器最小宽度归零并限制滚动容器宽度。章节用原生水平滚动，避免与页面垂直滚动争夺手势。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。
