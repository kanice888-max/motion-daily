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

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　以连续的海层画面表现向下深度，保留可见的下一层边缘和真实深度读数。
- **实际差距**　原版标题、层数标签、当前层重复名称和操作说明分散视觉；标题在浅青背景对比不够。
- **修改与复测**　减少外围标签，海层渐变满幅呈现，连续窄边提示横向滚动；深度及章节定位保留，键盘可读章节名称。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
