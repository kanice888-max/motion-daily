# TraceReceipt · core

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
部署任务状态、订单履约、文件同步与恢复。

## React（第二套业务数据）
```tsx
import {TraceReceipt} from "./TraceReceipt"
const props = {"title":"订单履约","steps":[{"id":"paid","title":"付款确认","state":"done"},{"id":"pack","title":"拣货","state":"running","progress":42,"detail":"3 of 7 items"},{"id":"ship","title":"发货","state":"waiting"}]} as Parameters<typeof TraceReceipt>[0]
<TraceReceipt {...props} onSelect={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-trace-receipt/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-trace-receipt/embed.js"></script>
<md-dot-trace-receipt data-props="{&quot;title&quot;:&quot;订单履约&quot;,&quot;steps&quot;:[{&quot;id&quot;:&quot;paid&quot;,&quot;title&quot;:&quot;付款确认&quot;,&quot;state&quot;:&quot;done&quot;},{&quot;id&quot;:&quot;pack&quot;,&quot;title&quot;:&quot;拣货&quot;,&quot;state&quot;:&quot;running&quot;,&quot;progress&quot;:42,&quot;detail&quot;:&quot;3 of 7 items&quot;},{&quot;id&quot;:&quot;ship&quot;,&quot;title&quot;:&quot;发货&quot;,&quot;state&quot;:&quot;waiting&quot;}]}"></md-dot-trace-receipt>
<script>
  document.querySelector('md-dot-trace-receipt').addEventListener('trace-select', e => console.log(e.detail.value))
</script>
```
事件：`trace-select`, `trace-retry`, `trace-pause`, `trace-resume`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
## 主题
在组件外层覆盖 `--md-surface`、`--md-fg`、`--md-accent`、`--md-border`、`--md-radius`（保留组件自己的默认值）；材质和图片本身随输入数据，不要求与站点主题强制一致。

## 参考与复审
- https://animate-ui.com/docs/primitives
- https://motion-primitives.com/docs/disclosure
- https://magicui.design/docs/components/animated-list
- https://www.cult-ui.com/docs/components/halo-notification
- https://reactbits.dev/
- https://www.fancycomponents.dev/components
- https://linear.app/docs/inbox
- https://vercel.com/docs/spend-management

参考高频产品槽位、可控状态、原生键盘交互与各库公开目录；独立实现，不搬运源码。历史控件改为数据驱动，详情页和 HTML 使用同一实现。具体视觉、数据与复测见本次测试脚本。

## Props / Design Review

- **设计取舍与实际差距**：重做任务状态执行轨迹：组件内部假计时器、假失败与假成功全部删除；宿主传入阶段、状态、进度及错误详情。重试是事件，请宿主更新状态。
- **API 与默认值**：title、steps（id/title/detail/state/progress/message）、onSelect、onRetry、onPause、onResume、disabled。progress 0–100，done 显示100；空态与异常状态可展示。React 示例宿主明确演示状态更新，HTML 只发事件。
- **轨道判断**：核心 Core 任务状态槽位；保留已完成流程，错误与后续动作绑定具体步骤。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。

## 2026-12-24 独立复审与改版

基准：57b628e114fd18272531dd164367408dd0d66a20。原版在完整/等待状态仍画进度条，错误消息重复且与操作分离，HTML 与列表里的 Retry 只追加请求文本，不能体验暂停或恢复。独立初审 REVISE。保留流程回执的贯穿导轨、纸面语气和受控任务状态，不重新发明无用途的操作。

- 完成与等待只呈现节点及状态；当前步骤包含真实已知进度、错误详情与直接操作。错误仅出现一次，Chevron 明确表示有可展开的实际内容；无数据时不造进度值。
- 实线记录完成路径，虚线表示尚待执行的路径。短进度轨归属于当前步骤，不再为所有步骤堆装饰。错误/运行/暂停都有文本和形状，不能只靠颜色理解。
- `TraceReceipt` 不绑定最大宽度、底板、阴影或业务案例。可选纸质展示宿主由 `showcase.css` 提供；裸控件继承宿主字体与布局，可选 `className` / `style`。
- React、列表及普通 HTML 演示采用同一局部示例状态转换，保留原进度，不伪造真实任务完成。裸 HTML 只派发公开事件；React/HTML 宿主接到操作后负责实际处理并通过新 steps 确认。请求未确认前防止重复派发；要重试或拒绝时提供新的 steps（即使状态未改变），即可解除等待。没有自动任务、计时器或网络请求。
- 样式接口：`--md-surface`、`--md-fg`、`--md-muted`、`--md-border`、`--md-accent`、`--md-on-accent`、`--md-error`、`--md-radius`。在深色宿主设置背景对应的 surface 及高对比前景/状态色。

两个复用验证宿主：项目文件页面的独立 220px 暗色侧栏，和批处理页面的表格旁内嵌任务区。分别真实接入 React/HTML，仅公开接口换数据、状态和主题；同页实例不互相影响。组件未借用 Notice Ledger 的通知叠页或其他作品：核心是故障处保留已完成轨迹、继续命令归属于具体步骤。归类仍为基础款反馈，保留原正式日期与所有 URL。

运行 `npm run build`、`python tests/trace-receipt-review.py`（环境变量 CHROMIUM 可指定 Chromium 路径）。测试覆盖三入口 1440/390 明暗四组、展开中间反转、键盘、触摸、Retry/Pause/Resume、宿主独立事件和防重复、数据极值与多实例、空态、禁用、缩减动效；保留默认、展开、错误与运行截图。此版未验证 Firefox、Safari 原生浏览器。

### 技术复评（当前版本）

- 合理交互 8 / 10 / 10 / 10 / 10 / 10 = 29/30。扣分：只提供 onSelect 回调但没有可展开数据的宿主，其普通步骤名可选择且不显示展开箭头，由宿主处理后续反馈；该入口的第一眼可发现性弱于带内容的展开入口。
- 动效 10 / 10 / 10 / 10 / 10 = 25/25。1440 与 390 的真实展开反转采样各 31 帧；P95 分别 16.8 / 16.7ms，95ms 时反向前后高度均为 25.45px，最终回零。进度、节点状态和显隐连续结束。
- 布局 10 / 10 / 10 / 10 = 20/20；无障碍 10 / 10 / 10 = 15/15；工程 10 / 10 = 10/10。依据上述 12 组真实页面及两种独立 React/HTML 宿主、长内容、0/100、未知进度、禁用、空数据、实际事件、防重复派发、键盘焦点、触摸、减少动态效果与多实例实测。
- 合计 **99/100（上述 Chromium 实测范围，不是审美评分）**。四道否决题通过（两组真实数据、两种布局双渲染、公开接口零私有改码、基础款独立用途及库内查重）。
- 独立视觉审核：最终候选 PASS。本体与演示分离、信息层级、视觉完成度、三个入口实际动作均通过；初审指出暗色「切换示例」对比不足，已修后重新检查。保留已完成实线与未完成虚线，细分隔线有助于展开后的节点归属，回执抬头与暖纸色仅为演示风格。此轮不增加作品或修改每日任务。
