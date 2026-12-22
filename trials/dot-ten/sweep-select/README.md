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
