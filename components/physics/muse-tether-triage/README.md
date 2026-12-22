# Tether Triage · 牵引分诊

把一张任务卡往四个方向拉：方向决定动作，拉动的距离与松手速度共同决定力度。卡片被两条弹性牵引带拴在舞台两侧，拉动时一侧绷紧变粗变色、另一侧松弛下垂，松手前读数区实时写明将要执行的结果——例如向右轻拉是「稍后 1 小时」，拉得更远变成「明天再看」。没拉过决定线就松手，卡片带着松手速度弹回原位，不执行任何动作；短促有力的甩动则可以越过距离门槛直接提交。

[React 预览](https://kanice888-max.github.io/motion-daily/muse-tether-triage/) · [独立 HTML 页面](https://kanice888-max.github.io/motion-daily/muse-tether-triage/demo.html)

## 操作

- 拖动卡片：← 归档、→ 稍后、↑ 置顶、↓ 降级。拉得越远力度越大（1–3 级），快速甩出同样生效。
- 键盘：Tab 聚焦卡片后按方向键执行 1 级力度，Shift + 方向键为 3 级。
- 卡片下方有同等功能的按钮，以及「撤销」恢复上一项决定。
- 系统启用减少动态效果（prefers-reduced-motion）时，取消弹簧与飞出动画，决定即时生效。

## React + TypeScript

将同目录的 `TetherTriage.tsx` 和 `tether-triage.css` 复制到项目。需要 React、React DOM 和支持 CSS 导入的 TSX 构建工具。

```tsx
import { TetherTriage, type TetherDecision } from "./TetherTriage"

export function Inbox() {
  return (
    <TetherTriage
      label="任务分诊"
      onDecision={(d: TetherDecision) => console.log(d.action, d.magnitude, d.label)}
    />
  )
}
```

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `items` | `TetherItem[]` | 待分诊队列 `{id, title, meta, tag}`，默认内置 4 条示例 |
| `label` | `string` | 组件标题与无障碍名称，默认「任务分诊」 |
| `onDecision` | `(decision) => void` | 每次决定后回调，含动作、力度 1–3、松手速度（px/ms）与中文结果文案 |

## 普通网页

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/muse-tether-triage/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/muse-tether-triage/embed.js"></script>
<md-muse-tether-triage label="任务分诊"></md-muse-tether-triage>
<script>
  document.querySelector("md-muse-tether-triage")
    .addEventListener("tether-decision", e => console.log(e.detail))
</script>
```

JS 已包含 React 运行时，整个页面引入一次即可。用普通块级容器控制最大宽度。

## 设计笔记与来源

2026-12-22 · 启发来自两处公开的设计系统资料，只取原则、不复制成品：

- Apple WWDC18《Designing Fluid Interfaces》：手势反馈应连续跟随手指，动画要可打断、能继承松手速度。Tether Triage 的回弹与飞出都从松手瞬间的速度继续，拖动中途改向不会跳变。https://developer.apple.com/videos/play/wwdc2018/803/
- Material Design 3 的 motion physics（2025）：弹簧由刚度、阻尼与初速度定义，天然处理打断与重新定向。本组件的回位弹簧即按此模型实现。https://m3.material.io/m3/pages/motion-overview/

与常规左右滑动操作的区别：这里方向、距离、速度三个输入量同时参与决定结果，牵引线的张力与读数文案在松手前就把「将要发生什么、力度多大」说清楚，动效本身就是操作逻辑的一部分，而非事后装饰。

## 设计复盘

发布前按 Design Review 实际打开构建后的展示页与演示页，用桌面、移动（390×844）、暗黑外框和拖动中途的截图逐项检查，发现并改进：

- 初版只有一根从舞台中心连到卡片的牵引线，几乎被大卡片遮住，「被拴住」的核心视觉不成立；把线提到卡片上方又会横穿标题、像删除线。最终改成两条弹性带，分别锚定舞台左右侧与卡片左右边缘：拉动时尾随侧绷紧变粗变色、领先侧松弛下垂，张力在任何位置都看得见，也不遮挡文字。
- 边缘动作标签最初会被拖出的卡片盖住，调整层级后标签始终在卡片上方，预览状态可读。
- 自动化实测抓到提交后卡片飞出动画永不结束（速度衰减的位移上限小于完成阈值），下一项不出现、撤销一直禁用；改为沿方向加速飞出并加安全完成上限后复测通过。
- 最终验收：桌面与移动尺寸下初始、拖动预览、提交切换、撤销恢复状态均清晰，无文字截断、横向溢出或布局跳动；明暗切换只影响外层模板，组件自身色彩不变。发布后已在公开页面实际拖动复查，结果与本地一致。


### 按 design.md 对照更新（2026-12-22）

- **设计取舍**：对照首页 Peel Ticket（对象本身即交互区、强调色指示操作点）。第一眼是被双带拴住的任务卡，保留深色舞台衬托纸卡与橙色牵引带的构图。
- **实际差距**：桌面/250px 缩略下内层圆角框+点阵与外层卡片套娃，卡片偏小、牵引带细，底部常驻说明句与四向标签争夺焦点；390px 下放大卡片后压住左右边缘标签。
- **修改与复测**：去掉内层边框与点阵，卡片放大（356px/标题 31px），牵引带基础宽度 2→3、静止不透明度提高，初始状态句清空（只在操作后出现）；移动端卡片收至 72% 并同步带锚点计算。同条件复拍桌面/390/320 与 250px 缩略，卡片与双带为唯一焦点，标签不再被遮。
- **验收范围**：正式页与 demo.html、1440/390/320、明暗外框、reduced-motion、既有自动化 15/16（唯一失败为首页改版后旧断言「Dot 首页含 Crest」，与本件无关）。未验证：真实触屏设备手感。

### 按 design.md 新版复核（2026-12-22）

- **设计取舍**：希望用户第一眼看到被两条牵引带拴住的任务卡，四个方向标签即操作方向；深色舞台与奶油卡面是本件自己的色调，海报式主次适合「甩卡分诊」的动作。
- **实际差距**：320px 窄容器下卡片占 72% 宽，左右「归档/稍后」标签被卡片边缘遮挡、压住标题——容器最紧张状态不合格。
- **修改与复测**：窄屏卡片收至 60%、标题 20px、侧标签贴边内收；同条件复拍 320/390/桌面，四个方向标签完整可见、标题不再被遮。
- **布局自明（design.md 最终版）**：删除顶部「任务分诊」次级标签（保留为 section 无障碍名称），只留队列计数；方向标签与卡片内容本身说明操作。
- **验收范围**：正式页与 demo.html、1440/390/320、核心拖动、明暗外框、reduced-motion。未验证：真实触屏设备手感。

## 测试结果

2026-12-22 本地实测（Node 24，`npm ci` + `npm run build` + `npm run preview`，Chromium 自动化 16/16 通过）：

- React 展示页与普通 HTML 演示（自定义元素 + `tether-decision` 事件）均正常渲染与提交决定。
- 鼠标小拖动未过决定线时预览并弹回、不执行；长拖动按距离给出 2 级力度；短距离快速甩动靠速度提交。
- 触屏拖动（390×844 移动视口）可提交且页面无横向溢出。
- 键盘方向键、Shift + 方向键强力度、撤销恢复均正常。
- prefers-reduced-motion 下决定即时生效，无飞出动画。
- 明暗切换只改变外层模板，组件卡面颜色不变；Muse 专区列出本作品，Dot 专区与 Crest 页面不受影响。
- 全程无控制台错误。
