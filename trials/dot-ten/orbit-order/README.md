# OrbitOrder · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
周期任务顺序、快捷操作轮盘、播放队列循环排序。

## React（第二套业务数据）
```tsx
import {OrbitOrder} from "./OrbitOrder"
const props = {"items":[{"id":"0","label":"开"},{"id":"1","label":"关"},{"id":"2","label":"调"},{"id":"3","label":"存"}]} as Parameters<typeof OrbitOrder>[0]
<OrbitOrder {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-orbit-order/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-orbit-order/embed.js"></script>
<md-dot-orbit-order data-props="{&quot;items&quot;:[{&quot;id&quot;:&quot;0&quot;,&quot;label&quot;:&quot;开&quot;},{&quot;id&quot;:&quot;1&quot;,&quot;label&quot;:&quot;关&quot;},{&quot;id&quot;:&quot;2&quot;,&quot;label&quot;:&quot;调&quot;},{&quot;id&quot;:&quot;3&quot;,&quot;label&quot;:&quot;存&quot;}]}"></md-dot-orbit-order>
<script>
  document.querySelector('md-dot-orbit-order').addEventListener('orbit-change', e => console.log(e.detail.value))
</script>
```
事件：`orbit-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：节点从固定 A–F 改为 id/label 列表，环形布局随节点数变化；中心显示真实标签，长标签截断但可读完整可访问名称。
- **API 与默认值**：items（id/label）、value/defaultValue（唯一 id 的排列）、onChange、disabled。推荐 3–6 节点，短标签；错误排列显示提示。
- **轨道判断**：环形队列候选让位与重排，区别于线性 sortable；取消恢复旧顺序。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
