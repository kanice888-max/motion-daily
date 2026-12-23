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
