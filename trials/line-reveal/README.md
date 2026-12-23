# Line Reveal · 逐行文字揭示

Dot · 文字与排版 · core · 隔离试验。把一个标题按浏览器实际断行依次揭开。外部控制排版，不依赖演示页底色、字体或业务数据。预览在本地构建的 `/trials/line-reveal/` 和 `/trials/line-reveal/demo.html`，未占用正式名额。

## 接入

React 18+ 与 React DOM，复制 [LineReveal.tsx](LineReveal.tsx) 和 [line-reveal.css](line-reveal.css) 到同一目录。无需其他运行时依赖。

```tsx
import { LineReveal } from "./LineReveal"

export function Headline() {
  return <h1><LineReveal text="沿着海岸线，慢慢走回城市。" delay={85} /></h1>
}
```

普通网页只需将生成的两个 embed 文件放在页面旁。这里以窄栏的文章题目为例。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<aside style="max-width: 230px">
  <h2><md-line-reveal data-props='{"text":"A small guide to the northern coast","direction":"left"}'></md-line-reveal></h2>
</aside>
```

| 参数 | 用法 |
| --- | --- |
| text | 必填字符串，可含换行。空值不产生动画。 |
| direction | up（默认）、down、left、right，指文字移动方向。 |
| delay | 每行间隔，默认 120ms，限制 0–400ms。 |
| duration | 单行时长，默认 650ms，限制 0–3000ms。0 直接显示。 |
| restartKey | React 数值变化时从头播放，不替换正文节点。HTML 调用元素的 `replay()`。 |
| 外观 | 默认继承字体和颜色，可覆盖 `--md-reveal-color`。React 可传 className 和 style，HTML 在宿主上设样式。 |

更换文字或方向时重新分行播放。修改间隔或时长时，正在显示的行保持进度，等待中的行采用新时序。已播完时，停止调参 180ms 后预演一次。预览页切换宽度时重新播放。无业务事件。宿主决定标题语义和字号。预览中的蓝色和斜体只属于演示层。长于 2048 个 UTF-16 代码单元或超过 24 行时直接显示，避免为长文创建大量动画层。容器尺寸变化、字体切换完成或打开减少动态效果时结束动画，保持正文可读。再次播放按新的行宽计算。

## Design Review

相较 7700b32，[连续性测试](../../tests/continuity.cjs) 中同帧 11 次输入从 11 次更新降为 1 次。React 与 HTML 的首行动画在 650ms 中播放至 280ms 时改为 1300ms，保留同一动画并接续到 560ms。两次的相对进度相同。

参考 [React Bits · Split Text](https://www.reactbits.dev/text-animations/split-text) 的试用流程、[Motion-Primitives · Text Effect](https://motion-primitives.com/docs/text-effect) 的逐行分组参数 `per="line"`、[Animate UI](https://animate-ui.com/docs/primitives/animate-ui/splitting-text)、[Fancy Components](https://www.fancycomponents.dev/docs/components/text/vertical-cut-reveal)、[Magic UI](https://magicui.design/docs/components/blur-fade) 与 [Cult UI](https://www.cult-ui.com/docs/components/text-animate) 的入场方式。独立使用 Range 测量浏览器排版，保留单份可读文字，临时动画层对辅助技术隐藏，结束后释放。

[自动化验证](../../tests/playground.cjs) 使用无头 Edge 的 1440px 桌面和 360px 触屏模拟。主标题和 230px 侧栏分别运行复制出的 React 和 HTML 示例，核对引号、换行、中英文、表情、空内容、长标题、方向和时长。测试重播、预设、重置、分享回读、键盘与触控、减少动态效果、主题与多实例。剪贴板使用测试替身。

首次逐行位移时，前一行残影进入下一行。将移动文字和静止窗口分别裁切后复查中间帧，残影消失。默认页在所有尺寸沿用 Crest Slider 的导航顺序与介绍版式。演示下方可编辑文字、切换方向、选择预设。逐行间隔与动画时长可拖动滑杆或直接输入毫秒数，回车或移出焦点时按各自范围和步长校正。预览和两种调用代码同步更新。试验尚未进行跨浏览器、真机或读屏器验收，无正式发布评分。


## 正式入库完整验收 · 2026-12-23

用户明确选择本件从既有隔离试作补收录。原日期和旧地址保留；基准 `ae78617`，按最新 `f62832f` 规则执行。先保存真实基准画面，逐项核对实际使用，独立审核的本体与视觉问题修改后同条件复测；不把审美偏好折算为技术分。

**修改：** 保留已通过的透明文字本体，补齐页面隐藏/离屏时暂停与可见后恢复，清理 visibilitychange 监听。

- 实际 React / HTML 站点与两个不同结构独立宿主：1440桌面与390模拟真触控，第二套中文/英文和窄侧栏主题变量；8组本件测试通过，额外两种屏宽实测正常状态、极值、连续调整、中断/恢复（视觉型按等价动作）、空值/禁用适用情形、卸载/再次挂载、多实例ID与样式隔离。真实独立审稿员分别核对原版、改版默认/动作/末态与裸本体。
- 额外连续操作帧样本 68 帧，P95 16.7ms 左右，最大16.8ms 左右（仅 Dot 云端 Chromium 本次观测，不代表所有硬件）；减少动态效果支持。实际记录见 `tests/six-promote-review.py`、`tests/six-promote-states.py`、`tests/six-promote-frames.py`。
- **复现：** `npm run build` 后 `CHROMIUM_BIN=/tmp/chromium python tests/six-promote-review.py`，再运行 states、frames 脚本。测试生成两种独立宿主，正式/旧别名源码同源。未验证 Safari/Firefox、全部硬件或真实读屏应用；交互等价项以实际 DOM/键鼠/触屏和语义验证计分。

| 维度（总规范原始顺序） | 原始分 | 实得 |
| --- | --- | ---: |
| 视觉等价交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 内容可读性与布局适配 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程质量及复用 | 10 / 10 | 10 |
| **总分** | 20 项原始分各除以二相加 | **100/100** |

扣分与边界：在测试范围内未见阻断；超过2048字符/24行有明确静态降级，不做无限层动画。

四道否决题：①真实内容/参数可替换；②分别实际用两种结构的 React 与 HTML 宿主；③公开参数/样式变量即可，裸本体无需移除业务界面或覆盖私有样式；④原轨道、设计独立性与两库查重已核对。四道通过。用户批准仅此件补收录，不新增其他每日创作名额。

### 本版本独立视觉审核

独立复审：本体和视觉 PASS。透明原字与真实断行遮罩均成立，三个预设、混合中文/特殊字符、复显和裸宿主一致，不强加装饰。补测离屏暂停/恢复，无新阻断。

### 2026-12-24 首页展示修复

基准 `5b14c53`：详情页具有大号蓝色 Georgia 斜体，而首页缺少宿主选择器，错误落到16px Arial。仅修复网站的首页宿主 CSS，裸组件及动效实现不变；1440px 首页实测84px，390px实测50px，浅/深主题均可见。首页、详情与独立宿主实测通过；重播、改参、可见性与多实例相关回归通过。未改变原技术评分。

独立视觉复审（本次修复实际构建）：本体与演示分离 PASS，视觉完成度 PASS；对照转正前及转正后基准，真实 /docs/、React/HTML 详情、1440/390、明暗色及两个独立宿主的默认/动作/末态均已查看，未发现发布阻断。
