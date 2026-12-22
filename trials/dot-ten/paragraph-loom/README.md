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


## 2026-12-22 · design.md 视觉改版
- **设计取舍**：对照首页 Paragraph Loom 的黑底粗体与斜体衬线、单根参考线。比较等比压缩的两字海报与真实词组排版；选择后者。“Make room for what matters.” 的文字本身成为可重新排列的主角，不制作独立假海报。参考 [Apple HIG Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles) 的操作反馈与简化原则。
- **实际差距**：旧版约 265px 缩略图首先看到参数栏、细网格和大片空位，真正操作的文字难以辨认。新版本第一轮 390px HTML 隐藏的测字容器内在宽度引发横向溢出。
- **修改与复测**：使用真实字体的 DOM 字宽与基线逐词重排，改深色排版画面，以大号粗体和衬线斜体形成层级；拖动参考线，读数反馈实际列宽。齐左、两端对齐继续可用；网格、行尾余量与统计移动到按需展开 Measure。隐藏测量层限制为零宽可测子元素，移动和窄屏无溢出。短距离词入场替代重叠滑行，极窄和最宽状态均检查词框无碰撞。
- **验收范围**：约 265px 等比并排，1440/390/320 实际 React、独立 HTML、Docs 及普通嵌入；触摸、指针反向、键盘、对齐、极值、复原、主题、减少动态。未验证其他浏览器或物理设备，采用固定示例短句，不是完整文字编辑器。

回归：[`tests/design-002-005.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-002-005.py)。


## 新版 design.md 复审 · 保留视觉排版本身
- **设计取舍**：真实粗体与斜体字形、负空间和参考线组成主要操作对象；深色排版画面有题材自身理由，不依赖品牌首页。对照无网格的默认态和开启测量态，默认大字先吸引注意，测量按需出现。
- **复测结论**：独立宿主在 560、440、439、320、260px 的真实宽度中重新排版，最窄容器无意外横向溢出；实际验证边线操作、齐左/两端对齐、键盘、触屏、减少动态与双入口。当前形态已符合新版原则，组件实现不做无意义的换皮。

复测：[`tests/design-container-smoke.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-container-smoke.py)。实际使用 Chromium；其他浏览器和物理设备未验证。
