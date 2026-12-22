# Paragraph Loom · 2026-12-22 Dot 创意探索
文字像活字一样重新排版：拖动蓝色边线改变文字列宽，词组在行间连续移动，可观察排版密度和行长。

## 操作
拖动右边蓝线改变列宽；方向键微调，点击 Reset 恢复。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/motion](https://developer.apple.com/design/human-interface-guidelines/motion)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { ParagraphLoom } from "./ParagraphLoom"
<ParagraphLoom />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-paragraph-loom></md-dot-paragraph-loom>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
调整蓝色边线的坐标，使其与实际字符列严格对应；用容器相对字体尺寸和基线网格避免字符间不自然的空档。实测词组移动后不越过右侧边界，保留键盘微调及 reset。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## 二次精修（用户选中）
拖动蓝色页边线，活字在行间连续重排；切换齐左与两端对齐，橙色标记实时揭示行尾剩余空间。
拖动右边蓝线；切换 Rag / Justify，方向键微调列宽，Home / End 到两端。

二次 Review 曾发现多个词在转行时沿相交路径滑动，造成短暂重叠；改为稳定新位置、小幅入场反馈，同一行两端对齐时才平移；行高与基线网格统一。通过实际拖到 16ch 时任意词边界不重叠的几何断言。

复验脚本：[`tests/dot-polish-smoke.py`](../../../tests/dot-polish-smoke.py)，桌面与触屏、React 和 HTML 两个入口均通过。
