# FrameShift · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
电商主图裁剪、社交媒体封面、CMS 缩略图。

## React（第二套业务数据）
```tsx
import {FrameShift} from "./FrameShift"
const props = {"src":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzI5NTM0YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2QwYzhhMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwIj48c3RvcCBzdG9wLWNvbG9yPSIjZjZkMDk4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOGY5ZDY2Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9InVybCgjZykiLz48Y2lyY2xlIGN4PSIyMDgiIGN5PSIxMTIiIHI9IjQyIiBmaWxsPSIjZjZkMDk4Ii8+PHBhdGggZD0iTTAgMTgyUTk1IDEzNiAxOTAgMTc4VDQwMCAxNjNWMzAwSDBaIiBmaWxsPSIjOGY5ZDY2Ii8+PHBhdGggZD0iTTAgMjI4UTEyNSAxODIgMjU4IDIyMlQ0MDAgMjA3VjMwMEgwWiIgZmlsbD0iI2QwYzhhMiIvPjxwYXRoIGQ9Ik02NCAzMDBWMTcwYTExOCAxMTggMCAwIDEgMjM2IDB2MTMwaC01MFYxNzBhNjggNjggMCAwIDAtMTM2IDB2MTMwWiIgZmlsbD0idXJsKCNwKSIvPjxwYXRoIGQ9Ik0xMTQgMzAwVjE3MGE2OCA2OCAwIDAgMSAxMzYgMHYxMzAiIHN0cm9rZT0iI2Y2ZDA5OCIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+","alt":"Green campaign image","initialRatio":"1:1","initialFocus":{"x":65,"y":50}} as Parameters<typeof FrameShift>[0]
<FrameShift {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/frame-shift/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/frame-shift/embed.js"></script>
<md-frame-shift data-props="{&quot;src&quot;:&quot;data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCA0MDAgMzAwIj48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgyPSIwIiB5Mj0iMSI+PHN0b3Agc3RvcC1jb2xvcj0iIzI5NTM0YiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI2QwYzhhMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJwIj48c3RvcCBzdG9wLWNvbG9yPSIjZjZkMDk4Ii8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOGY5ZDY2Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PHJlY3Qgd2lkdGg9IjQwMCIgaGVpZ2h0PSIzMDAiIGZpbGw9InVybCgjZykiLz48Y2lyY2xlIGN4PSIyMDgiIGN5PSIxMTIiIHI9IjQyIiBmaWxsPSIjZjZkMDk4Ii8+PHBhdGggZD0iTTAgMTgyUTk1IDEzNiAxOTAgMTc4VDQwMCAxNjNWMzAwSDBaIiBmaWxsPSIjOGY5ZDY2Ii8+PHBhdGggZD0iTTAgMjI4UTEyNSAxODIgMjU4IDIyMlQ0MDAgMjA3VjMwMEgwWiIgZmlsbD0iI2QwYzhhMiIvPjxwYXRoIGQ9Ik02NCAzMDBWMTcwYTExOCAxMTggMCAwIDEgMjM2IDB2MTMwaC01MFYxNzBhNjggNjggMCAwIDAtMTM2IDB2MTMwWiIgZmlsbD0idXJsKCNwKSIvPjxwYXRoIGQ9Ik0xMTQgMzAwVjE3MGE2OCA2OCAwIDAgMSAxMzYgMHYxMzAiIHN0cm9rZT0iI2Y2ZDA5OCIgZmlsbD0ibm9uZSIgc3Ryb2tlLXdpZHRoPSIyIi8+PC9zdmc+&quot;,&quot;alt&quot;:&quot;Green campaign image&quot;,&quot;initialRatio&quot;:&quot;1:1&quot;,&quot;initialFocus&quot;:{&quot;x&quot;:65,&quot;y&quot;:50}}"></md-frame-shift>
<script>
  document.querySelector('md-frame-shift').addEventListener('frame-change', e => console.log(e.detail.ratio))
</script>
```
事件：`frame-change`, `frame-focus`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：原场景是硬编码插图；改为输入任意图片、实际源宽高比与焦点，保持三种目标框、边界约束和候选预览。
- **API 与默认值**：src、alt、sourceAspectRatio（默认 4/3，应传入实际源比例）、ratio/initialRatio、focus/initialFocus（0–100），onChange、onFocusChange、disabled。目标画幅是 16:9/1:1/4:5，不自动导出图像。
- **轨道判断**：候选框变化时焦点与边界约束可见，区别于独立的比例切换按钮。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
