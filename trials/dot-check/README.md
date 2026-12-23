# TuckCard · original

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
Linear 归档工单、邮件收件箱、CRM 已处理事项。

## React（第二套业务数据）
```tsx
import {TuckCard} from "./TuckCard"
const props = {"title":"Order #1088","description":"Refund request resolved."} as Parameters<typeof TuckCard>[0]
<TuckCard {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/tuck-card/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/tuck-card/embed.js"></script>
<md-tuck-card data-props="{&quot;title&quot;:&quot;Order #1088&quot;,&quot;description&quot;:&quot;Refund request resolved.&quot;}"></md-tuck-card>
<script>
  document.querySelector('md-tuck-card').addEventListener('tuck-change', e => console.log(e.detail.archived))
</script>
```
事件：`tuck-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：档案纸张动作有辨识度，保留抓取与归档；把固定标题/正文改为宿主数据，受控归档可对接真实业务状态。暗色测试修正文件袋按钮对比。
- **API 与默认值**：title、description、archived/initialArchived（默认 false）、disabled、onChange；卡片是单条对象，不能作为批量档案系统。
- **轨道判断**：纸张连续滑入/提出，状态来自归档值，拖动取消不触发归档。另可设置 --md-secondary 和 --md-pocket-fg。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
