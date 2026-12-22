# SweepSelect · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
电商规格批选、文件管理标签、权限批选。

## React（第二套业务数据）
```tsx
import {SweepSelect} from "./SweepSelect"
const props = {"items":["XS","S","M","L","XL","XXL","Red","Blue","Green"],"defaultValue":[1,4]} as Parameters<typeof SweepSelect>[0]
<SweepSelect {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-sweep-select/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-sweep-select/embed.js"></script>
<md-dot-sweep-select data-props="{&quot;items&quot;:[&quot;XS&quot;,&quot;S&quot;,&quot;M&quot;,&quot;L&quot;,&quot;XL&quot;,&quot;XXL&quot;,&quot;Red&quot;,&quot;Blue&quot;,&quot;Green&quot;],&quot;defaultValue&quot;:[1,4]}"></md-dot-sweep-select>
<script>
  document.querySelector('md-dot-sweep-select').addEventListener('sweep-change', e => console.log(e.detail.value))
</script>
```
事件：`sweep-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：原始标签固定为十二项，修改为任意字符串列表和受控索引数组；指针命中限定在本控件，保留整笔撤销。换肤修正头部对比。
- **API 与默认值**：items、value/defaultValue（选中索引，默认空）、onChange、disabled。动态重排列表时宿主需要同步索引值。
- **轨道判断**：连续拖动扫选或取消，整笔由初始状态决定并可撤回。另可覆盖 --md-header-surface、--md-header-fg。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
