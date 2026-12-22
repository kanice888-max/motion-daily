# ParagraphLoom · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
海报编辑器、CMS 标题编辑、排版教学工具。

## React（第二套业务数据）
```tsx
import {ParagraphLoom} from "./ParagraphLoom"
const props = {"tokens":[{"text":"Type","kind":"bold"},{"text":"needs","kind":"bold"},{"text":"room","kind":"italic"},{"text":"to","kind":"italic"},{"text":"breathe.","kind":"italic"}],"defaultValue":20} as Parameters<typeof ParagraphLoom>[0]
<ParagraphLoom {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-paragraph-loom/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-paragraph-loom/embed.js"></script>
<md-dot-paragraph-loom data-props="{&quot;tokens&quot;:[{&quot;text&quot;:&quot;Type&quot;,&quot;kind&quot;:&quot;bold&quot;},{&quot;text&quot;:&quot;needs&quot;,&quot;kind&quot;:&quot;bold&quot;},{&quot;text&quot;:&quot;room&quot;,&quot;kind&quot;:&quot;italic&quot;},{&quot;text&quot;:&quot;to&quot;,&quot;kind&quot;:&quot;italic&quot;},{&quot;text&quot;:&quot;breathe.&quot;,&quot;kind&quot;:&quot;italic&quot;}],&quot;defaultValue&quot;:20}"></md-dot-paragraph-loom>
<script>
  document.querySelector('md-dot-paragraph-loom').addEventListener('loom-change', e => console.log(e.detail.value))
</script>
```
事件：`loom-change`, `loom-align`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：从固定英文短句改为外部 token 数组，保留测量和动态排版；最长 token 基于实测宽度缩放全组，避免超出宿主。
- **API 与默认值**：tokens（text、可选 kind）、value/defaultValue（12–32，默认23）、justify/defaultJustify（默认false）、onChange、onJustifyChange、disabled。token 由宿主分词，长词不可拆分；并非完整专业 CJK 排版引擎。
- **轨道判断**：边线驱动真实词宽测量和换行，而不是交换虚构字块。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
