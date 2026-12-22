# PeelTicket · core

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
电商订单详情、发票预览、报销单展开。

## React（第二套业务数据）
```tsx
import {PeelTicket} from "./PeelTicket"
const props = {"title":"订单明细 · 示例","amount":"299","unit":"¥","description":"订单 #1088","items":[{"label":"商品","amount":"¥279"},{"label":"运费","amount":"¥20"}]} as Parameters<typeof PeelTicket>[0]
<PeelTicket {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-peel-ticket/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-peel-ticket/embed.js"></script>
<md-dot-peel-ticket data-props="{&quot;title&quot;:&quot;订单明细 · 示例&quot;,&quot;amount&quot;:&quot;299&quot;,&quot;unit&quot;:&quot;¥&quot;,&quot;description&quot;:&quot;订单 #1088&quot;,&quot;items&quot;:[{&quot;label&quot;:&quot;商品&quot;,&quot;amount&quot;:&quot;¥279&quot;},{&quot;label&quot;:&quot;运费&quot;,&quot;amount&quot;:&quot;¥20&quot;}]}"></md-dot-peel-ticket>
<script>
  document.querySelector('md-dot-peel-ticket').addEventListener('peel-change', e => console.log(e.detail.value))
</script>
```
事件：`peel-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：小票示例原本是固定金额及行文；改为宿主金额、币种和任意明细行，纸张折叠仍然是明细披露。暗色测试修正折页与按钮文字。
- **API 与默认值**：title、amount（格式化字符串）、unit、description、items（label/amount）、value/defaultValue（0–1，默认0）、onChange、disabled。金额由宿主提供，不自行声称支付完成。
- **轨道判断**：成熟披露控件 Core，折页只遮挡明细并保留主账单。可覆盖 --md-cover-fg、--md-button-fg。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
