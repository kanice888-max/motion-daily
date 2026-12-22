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

本组件属于十类试验批次，非正式每日发行。

## Design Review
调整蓝色边线的坐标，使其与实际字符列严格对应；用容器相对字体尺寸和基线网格避免字符间不自然的空档。实测词组移动后不越过右侧边界，保留键盘微调及 reset。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。
