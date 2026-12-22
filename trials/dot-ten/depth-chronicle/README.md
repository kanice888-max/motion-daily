# DepthChronicle · core

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
项目时间线、订单里程碑、课程章节步骤。

## React（第二套业务数据）
```tsx
import {DepthChronicle} from "./DepthChronicle"
const props = {"label":"订单进度","unit":"h","items":[{"id":"a","title":"已确认","description":"订单进入仓库流程。","metric":0,"symbol":"✓"},{"id":"b","title":"已发货","description":"包裹交给配送员。","metric":12,"symbol":"→"},{"id":"c","title":"已送达","description":"完成配送。","metric":36,"symbol":"✓"}]} as Parameters<typeof DepthChronicle>[0]
<DepthChronicle {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-depth-chronicle/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-depth-chronicle/embed.js"></script>
<md-dot-depth-chronicle data-props="{&quot;label&quot;:&quot;订单进度&quot;,&quot;unit&quot;:&quot;h&quot;,&quot;items&quot;:[{&quot;id&quot;:&quot;a&quot;,&quot;title&quot;:&quot;已确认&quot;,&quot;description&quot;:&quot;订单进入仓库流程。&quot;,&quot;metric&quot;:0,&quot;symbol&quot;:&quot;✓&quot;},{&quot;id&quot;:&quot;b&quot;,&quot;title&quot;:&quot;已发货&quot;,&quot;description&quot;:&quot;包裹交给配送员。&quot;,&quot;metric&quot;:12,&quot;symbol&quot;:&quot;→&quot;},{&quot;id&quot;:&quot;c&quot;,&quot;title&quot;:&quot;已送达&quot;,&quot;description&quot;:&quot;完成配送。&quot;,&quot;metric&quot;:36,&quot;symbol&quot;:&quot;✓&quot;}]}"></md-dot-depth-chronicle>
<script>
  document.querySelector('md-dot-depth-chronicle').addEventListener('milestone-change', e => console.log(e.detail.value))
</script>
```
事件：`milestone-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：重做为 Milestone Rail，原项目 slug 不变。删除固定海洋叙事、伪深度与大幅海报；保留相邻卡片和横向定位，数据换成可落地业务里程碑。
- **API 与默认值**：items（id/title/description/metric/symbol）、label、unit、value/defaultValue（章节索引，默认0）、onChange、disabled。metric 是宿主业务指标，不伪造完成。
- **轨道判断**：成熟 Core 业务时间线：横向浏览、键盘定位、真实数值同步。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
