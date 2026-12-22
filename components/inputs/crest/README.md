# Crest · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
媒体编辑器音量、图像调色强度、打印曝光比例。

## React（第二套业务数据）
```tsx
import {Crest} from "./Crest"
const props = {"label":"Audio mix","defaultValue":32} as Parameters<typeof Crest>[0]
<Crest {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/crest/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/crest/embed.js"></script>
<md-crest data-props="{&quot;label&quot;:&quot;Audio mix&quot;,&quot;defaultValue&quot;:32}"></md-crest>
<script>
  document.querySelector('md-crest').addEventListener('crest-change', e => console.log(e.detail))
</script>
```
事件：`crest-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

历史事件负载保持兼容。

## Props / Design Review

- **设计取舍与实际差距**：Crest 已有原生 range 与回调，保留波峰惯性；补受控 value、disabled、主题变量。
- **API 与默认值**：label、value/defaultValue（0–100，默认 0）、disabled、onChange；原生 input 为可访问性入口，尾迹只作反馈。
- **轨道判断**：与常规 Slider 不同：运动尾迹反映变化速率，实际值立即生效。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
