# RailAtlas · core

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 图片分区

每个分区可传 `src`。照片按中心裁切，名称由按钮的可访问名称提供，图片本身用于装饰。可通过 `--md-photo-fg` 调整图片上的文字颜色。未传图片时保留原来的几何分区。演示复用[共享图库](../../../assets/photos/README.md)，离线时请将图片地址改为本地路径。

## 三个实际接入插槽
后台模块切换、工作区导航、文档分区。

## React（第二套业务数据）
```tsx
import {RailAtlas} from "./RailAtlas"
const props = {"items":[{"name":"Orders","id":"01"},{"name":"Stock","id":"02"},{"name":"Returns","id":"03"}],"defaultValue":0} as Parameters<typeof RailAtlas>[0]
<RailAtlas {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件通过回调报告交互，图片按传入的 src 加载。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-rail-atlas/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-rail-atlas/embed.js"></script>
<md-dot-rail-atlas data-props="{&quot;items&quot;:[{&quot;name&quot;:&quot;Orders&quot;,&quot;id&quot;:&quot;01&quot;},{&quot;name&quot;:&quot;Stock&quot;,&quot;id&quot;:&quot;02&quot;},{&quot;name&quot;:&quot;Returns&quot;,&quot;id&quot;:&quot;03&quot;}],&quot;defaultValue&quot;:0}"></md-dot-rail-atlas>
<script>
  document.querySelector('md-dot-rail-atlas').addEventListener('atlas-change', e => console.log(e.detail.value))
</script>
```
事件：`atlas-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：固定四个空间改为数据驱动的手风琴式水平导航：窄书脊保留相邻入口，轨道反映实际分区数量。暗色时分区文字保持可读。
- **API 与默认值**：items（id、name、可选 tone 和 src）、value/defaultValue（索引，默认0）、onChange、disabled。推荐 2–5 分区，更多分区需宽宿主。
- **轨道判断**：成熟导航槽位 Core：重点是稳定的相邻位置与完整操作反馈。分区色由 tone 或 --md-atlas-0 至 --md-atlas-3 决定，文字可覆 --md-panel-fg。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
