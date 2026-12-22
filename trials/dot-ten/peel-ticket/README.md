# Peel Ticket · 2026-12-22 Dot 创意探索
账单的明细藏在票面折页下。拖动折页逐层露出费用来源，折痕随着手势前进，主金额保留不动。

## 操作
按住票面下方折页上下拖动，或按方向键打开与收起。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/motion](https://developer.apple.com/design/human-interface-guidelines/motion)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { PeelTicket } from "./PeelTicket"
<PeelTicket />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-peel-ticket></md-dot-peel-ticket>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
初始部分露出金额导致数字截断，改为完全闭合的票面；交互中受真实遮挡逐层露出，完全打开后所有费用行清晰；增加 Home/End 到完整闭合和完全展开。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。
