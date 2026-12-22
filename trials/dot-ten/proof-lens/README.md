# ProofLens · core

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
照片调色、品牌稿版本比较、设计交付 QA。

## React（第二套业务数据）
```tsx
import {ProofLens} from "./ProofLens"
const props = {"src":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzE4MjY2YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2QyOTM4MyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwIj48c3RvcCBzdG9wLWNvbG9yPSIjZmZkNDg3Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYWY2NTVkIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9InVybCgjZykiLz48Y2lyY2xlIGN4PSIyMDgiIGN5PSIxMTIiIHI9IjQyIiBmaWxsPSIjZmZkNDg3Ii8+PHBhdGggZD0iTTAgMTgyUTk1IDEzNiAxOTAgMTc4VDQwMCAxNjNWMzAwSDBaIiBmaWxsPSIjYWY2NTVkIi8+PHBhdGggZD0iTTAgMjI4UTEyNSAxODIgMjU4IDIyMlQ0MDAgMjA3VjMwMEgwWiIgZmlsbD0iI2QyOTM4MyIvPjxwYXRoIGQ9Ik02NCAzMDBWMTcwYTExOCAxMTggMCAwIDEgMjM2IDB2MTMwaC01MFYxNzBhNjggNjggMCAwIDAtMTM2IDB2MTMwWiIgZmlsbD0idXJsKCNwKSIvPjxwYXRoIGQ9Ik0xMTQgMzAwVjE3MGE2OCA2OCAwIDAgMSAxMzYgMHYxMzAiIHN0cm9rZT0iI2ZmZDQ4NyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+","comparisonSrc":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzI5NTM0YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2QwYzhhMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwIj48c3RvcCBzdG9wLWNvbG9yPSIjZjZkMDk4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOGY5ZDY2Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9InVybCgjZykiLz48Y2lyY2xlIGN4PSIyMDgiIGN5PSIxMTIiIHI9IjQyIiBmaWxsPSIjZjZkMDk4Ii8+PHBhdGggZD0iTTAgMTgyUTk1IDEzNiAxOTAgMTc4VDQwMCAxNjNWMzAwSDBaIiBmaWxsPSIjOGY5ZDY2Ii8+PHBhdGggZD0iTTAgMjI4UTEyNSAxODIgMjU4IDIyMlQ0MDAgMjA3VjMwMEgwWiIgZmlsbD0iI2QwYzhhMiIvPjxwYXRoIGQ9Ik02NCAzMDBWMTcwYTExOCAxMTggMCAwIDEgMjM2IDB2MTMwaC01MFYxNzBhNjggNjggMCAwIDAtMTM2IDB2MTMwWiIgZmlsbD0idXJsKCNwKSIvPjxwYXRoIGQ9Ik0xMTQgMzAwVjE3MGE2OCA2OCAwIDAgMSAxMzYgMHYxMzAiIHN0cm9rZT0iI2Y2ZDA5OCIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+","alt":"Campaign color variants","labels":["Version A","Version B"],"defaultValue":{"x":0.45,"y":0.5}} as Parameters<typeof ProofLens>[0]
<ProofLens {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-proof-lens/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-proof-lens/embed.js"></script>
<md-dot-proof-lens data-props="{&quot;src&quot;:&quot;data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzE4MjY2YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2QyOTM4MyIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwIj48c3RvcCBzdG9wLWNvbG9yPSIjZmZkNDg3Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYWY2NTVkIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9InVybCgjZykiLz48Y2lyY2xlIGN4PSIyMDgiIGN5PSIxMTIiIHI9IjQyIiBmaWxsPSIjZmZkNDg3Ii8+PHBhdGggZD0iTTAgMTgyUTk1IDEzNiAxOTAgMTc4VDQwMCAxNjNWMzAwSDBaIiBmaWxsPSIjYWY2NTVkIi8+PHBhdGggZD0iTTAgMjI4UTEyNSAxODIgMjU4IDIyMlQ0MDAgMjA3VjMwMEgwWiIgZmlsbD0iI2QyOTM4MyIvPjxwYXRoIGQ9Ik02NCAzMDBWMTcwYTExOCAxMTggMCAwIDEgMjM2IDB2MTMwaC01MFYxNzBhNjggNjggMCAwIDAtMTM2IDB2MTMwWiIgZmlsbD0idXJsKCNwKSIvPjxwYXRoIGQ9Ik0xMTQgMzAwVjE3MGE2OCA2OCAwIDAgMSAxMzYgMHYxMzAiIHN0cm9rZT0iI2ZmZDQ4NyIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+&quot;,&quot;comparisonSrc&quot;:&quot;data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzI5NTM0YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2QwYzhhMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwIj48c3RvcCBzdG9wLWNvbG9yPSIjZjZkMDk4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOGY5ZDY2Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9InVybCgjZykiLz48Y2lyY2xlIGN4PSIyMDgiIGN5PSIxMTIiIHI9IjQyIiBmaWxsPSIjZjZkMDk4Ii8+PHBhdGggZD0iTTAgMTgyUTk1IDEzNiAxOTAgMTc4VDQwMCAxNjNWMzAwSDBaIiBmaWxsPSIjOGY5ZDY2Ii8+PHBhdGggZD0iTTAgMjI4UTEyNSAxODIgMjU4IDIyMlQ0MDAgMjA3VjMwMEgwWiIgZmlsbD0iI2QwYzhhMiIvPjxwYXRoIGQ9Ik02NCAzMDBWMTcwYTExOCAxMTggMCAwIDEgMjM2IDB2MTMwaC01MFYxNzBhNjggNjggMCAwIDAtMTM2IDB2MTMwWiIgZmlsbD0idXJsKCNwKSIvPjxwYXRoIGQ9Ik0xMTQgMzAwVjE3MGE2OCA2OCAwIDAgMSAxMzYgMHYxMzAiIHN0cm9rZT0iI2Y2ZDA5OCIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+&quot;,&quot;alt&quot;:&quot;Campaign color variants&quot;,&quot;labels&quot;:[&quot;Version A&quot;,&quot;Version B&quot;],&quot;defaultValue&quot;:{&quot;x&quot;:0.45,&quot;y&quot;:0.5}}"></md-dot-proof-lens>
<script>
  document.querySelector('md-dot-proof-lens').addEventListener('proof-change', e => console.log(e.detail.value))
</script>
```
事件：`proof-change`, `proof-size`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：删除内置固定场景，改为实图对比。图片内容不被主题变量重绘；镜圈和状态标签保持易读。
- **API 与默认值**：src、comparisonSrc（建议同尺寸同裁切）、alt、labels、value/defaultValue（0–1 x/y）、large/defaultLarge、onChange、onSizeChange、disabled。预览固定 8:5，不输出图片。
- **轨道判断**：成熟局部图像对比 Core；可通过 --md-lens 设置镜圈。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
