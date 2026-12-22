# LightRake · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
材质样本编辑器、图标浮雕预览、UI 主题表面测试。

## React（第二套业务数据）
```tsx
import {LightRake} from "./LightRake"
const props = {"cells":[{"x":0,"y":0,"kind":0},{"x":1,"y":0,"kind":0},{"x":2,"y":0,"kind":0},{"x":3,"y":0,"kind":0},{"x":4,"y":0,"kind":0},{"x":5,"y":0,"kind":0},{"x":6,"y":0,"kind":0},{"x":0,"y":1,"kind":1},{"x":1,"y":1,"kind":1},{"x":2,"y":1,"kind":1},{"x":3,"y":1,"kind":1},{"x":4,"y":1,"kind":1},{"x":5,"y":1,"kind":1},{"x":6,"y":1,"kind":1},{"x":0,"y":2,"kind":2},{"x":1,"y":2,"kind":2},{"x":2,"y":2,"kind":2},{"x":3,"y":2,"kind":2},{"x":4,"y":2,"kind":2},{"x":5,"y":2,"kind":2},{"x":6,"y":2,"kind":2},{"x":0,"y":3,"kind":0},{"x":1,"y":3,"kind":0},{"x":2,"y":3,"kind":0},{"x":3,"y":3,"kind":0},{"x":4,"y":3,"kind":0},{"x":5,"y":3,"kind":0},{"x":6,"y":3,"kind":0},{"x":0,"y":4,"kind":1},{"x":1,"y":4,"kind":1},{"x":2,"y":4,"kind":1},{"x":3,"y":4,"kind":1},{"x":4,"y":4,"kind":1},{"x":5,"y":4,"kind":1},{"x":6,"y":4,"kind":1},{"x":0,"y":5,"kind":2},{"x":1,"y":5,"kind":2},{"x":2,"y":5,"kind":2},{"x":3,"y":5,"kind":2},{"x":4,"y":5,"kind":2},{"x":5,"y":5,"kind":2},{"x":6,"y":5,"kind":2}],"defaultValue":{"x":0.6,"y":0.2},"defaultRelief":"recessed"} as Parameters<typeof LightRake>[0]
<LightRake {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-light-rake/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-light-rake/embed.js"></script>
<md-dot-light-rake data-props="{&quot;cells&quot;:[{&quot;x&quot;:0,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:1,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:2,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:3,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:4,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:5,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:6,&quot;y&quot;:0,&quot;kind&quot;:0},{&quot;x&quot;:0,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:1,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:2,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:3,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:4,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:5,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:6,&quot;y&quot;:1,&quot;kind&quot;:1},{&quot;x&quot;:0,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:1,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:2,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:3,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:4,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:5,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:6,&quot;y&quot;:2,&quot;kind&quot;:2},{&quot;x&quot;:0,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:1,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:2,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:3,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:4,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:5,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:6,&quot;y&quot;:3,&quot;kind&quot;:0},{&quot;x&quot;:0,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:1,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:2,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:3,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:4,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:5,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:6,&quot;y&quot;:4,&quot;kind&quot;:1},{&quot;x&quot;:0,&quot;y&quot;:5,&quot;kind&quot;:2},{&quot;x&quot;:1,&quot;y&quot;:5,&quot;kind&quot;:2},{&quot;x&quot;:2,&quot;y&quot;:5,&quot;kind&quot;:2},{&quot;x&quot;:3,&quot;y&quot;:5,&quot;kind&quot;:2},{&quot;x&quot;:4,&quot;y&quot;:5,&quot;kind&quot;:2},{&quot;x&quot;:5,&quot;y&quot;:5,&quot;kind&quot;:2},{&quot;x&quot;:6,&quot;y&quot;:5,&quot;kind&quot;:2}],&quot;defaultValue&quot;:{&quot;x&quot;:0.6,&quot;y&quot;:0.2},&quot;defaultRelief&quot;:&quot;recessed&quot;}"></md-dot-light-rake>
<script>
  document.querySelector('md-dot-light-rake').addEventListener('rake-change', e => console.log(e.detail.value))
</script>
```
事件：`rake-change`, `rake-relief`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：从固定纹理板改为外部网格数据；不同样纹和光源独立，保留逐纹理计算的方向/强度关系，控制与材质颜色均可覆盖。
- **API 与默认值**：cells（x:0–6，y:0–5，kind:0/1/2）、value/defaultValue（光位置0–1 x/y，默认.25/.25）、relief/defaultRelief、onChange、onReliefChange、disabled。属于 7×6 样本网格，不是全功能 3D 渲染器。
- **轨道判断**：移动光源，真实方向影响每个纹理；材料可覆盖 --md-material、--md-material-mid、--md-material-dark、--md-shadow、--md-highlight。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
