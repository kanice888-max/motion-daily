# Sweep Select · 2026-12-22 Dot 创意探索
把多项选择变成一笔可撤回的画刷：从任意格开始决定选择／取消，扫过多格实时生效，不必逐个点击。

## 操作
按住格子扫过其他格子，松手形成一次操作；Undo 撤销整笔。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/gestures](https://developer.apple.com/design/human-interface-guidelines/gestures)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { SweepSelect } from "./SweepSelect"
<SweepSelect />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-sweep-select></md-dot-sweep-select>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
检查拖动中的扫选连续性，插值采样避免高速移动漏选；捕获触屏手势后原生 click 偶发被抑制，添加短 touch release 和去重以保证 Undo。起点模式不会因重复经过格子反转。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## 二次精修（用户选中）
以一次扫选手势完成一组输入；起点决定添加或移除，轨迹、增减数量与临时描边实时提示，松手提交、整笔撤销。
从空格或已选格开始连续扫过；观察添加或移除轨迹，点 Undo 一次撤销上次整笔。

二次 Review 检查添加与取消两种轨迹，松手才把增减提交为一次 Undo，pointercancel 或失去捕获还原起始状态；中途清楚显示新增/移除数量，轨迹在释放后消失。

复验脚本：[`tests/dot-polish-smoke.py`](../../../tests/dot-polish-smoke.py)，桌面与触屏、React 和 HTML 两个入口均通过。


## 2026-12-22 · design.md 视觉改版
- **设计取舍**：对照 Crest Slider 的主读数与强调色，以及 Gear Dial 的可触感边缘。比较分散圆角标签和紧凑独立实体键矩阵；键之间规整的路径更容易扫过，一眼看到钴蓝已选键、白色未选键与可点击方形勾选位置。参考 [Apple HIG Gestures](https://developer.apple.com/design/human-interface-guidelines/gestures/) 的手势可预判与反馈原则。
- **实际差距**：旧版缩到约 265px 只见黑底外框和小字标题，选中焦点较弱，顶部意图与底部文案拥挤。
- **修改与复测**：去掉通用卡片，改为独立亮面键阵和单条必要读数/Undo 控制；主状态由钴蓝/白色与勾选实形双重表达。扫选时橙色触点和轨迹跟指针，新增与移除立即显示增减；取消/失去捕获回到起始状态，松手记录一次可撤回笔画。减少空闲说明并保留无障碍状态，视觉压键层次随状态而变。快速扫过、移除、反向、取消及一笔撤回均重新测试。
- **验收范围**：约265px 缩略、1440/390/320 的 React、HTML、Docs 及普通同步嵌入，鼠标、实际触摸、键盘、主题、减少动态。其他浏览器或物理设备未验证；固定演示十二项，没有真实外部选项数据。

回归：[`tests/design-002-005.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-002-005.py)。


## 新版 design.md 复审 · 宽窄键阵
- **设计取舍**：扫选场景希望一眼辨认被选择的一组键，并用刷头迹线阅读当前笔画。将旧钴蓝改为独立的深青绿与亮黄绿勾选/触点，白色键未选；移除笔画仍用不同暖色及虚线表达。
- **实际差距与修正**：原三列布局在宽容器浪费横向扫动距离。收纳型三列与操作型四列对照后，宽度达到 440px 时切换四列，较窄容器保留三列和触控面积。同一批选中状态在 560→440→439→320→260px 的重排中保持；实测添加、移除、撤销与取消均有效。React、HTML、独立宿主、触屏与键盘回归通过。

复测：[`tests/design-container-smoke.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-container-smoke.py)。实际使用 Chromium；其他浏览器和物理设备未验证。
