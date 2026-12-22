# RangeEcho · original

2026-12-22 新规范复审改版：将业务数据与视觉机制分离，保留已有正式编号、slug 与公开入口。旧版历史可从 Git 查看。

## 三个实际接入插槽
销售趋势对比、运营分析、设备性能窗口比较。

## React（第二套业务数据）
```tsx
import {RangeEcho} from "./RangeEcho"
const props = {"values":[20,18,24,30,12,28,34,40,45,50,54,69],"defaultValue":[7,10],"unit":"k"} as Parameters<typeof RangeEcho>[0]
<RangeEcho {...props} onChange={value => console.log(value)} />
```

Props 类型由组件导出。业务数据由宿主传入；组件交互发出回调，不发起外部请求。React 详情可切换两套示例数据。
## 普通 HTML
```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/dot-range-echo/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/dot-range-echo/embed.js"></script>
<md-dot-range-echo data-props="{&quot;values&quot;:[20,18,24,30,12,28,34,40,45,50,54,69],&quot;defaultValue&quot;:[7,10],&quot;unit&quot;:&quot;k&quot;}"></md-dot-range-echo>
<script>
  document.querySelector('md-dot-range-echo').addEventListener('range-change', e => console.log(e.detail.value))
</script>
```
事件：`range-change`。元素升级后可设置 `element.props = props` 以更换数据并重置，或 `element.setProps(props, false)` 更新已受控的值而不重置。载入 JSON 使用 `data-props`。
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

- **设计取舍与实际差距**：真实数据数组替代固定采样，等长上期窗口随动；零基线显示不可比较，数组范围无效显示提示。
- **API 与默认值**：values（至少4个非负有限数）、value/defaultValue（半开区间索引，等长上期必须可用，默认后半）、unit、onChange、disabled。上期均值等于零不计算百分比。
- **轨道判断**：相邻等长时间窗联动与均值实时重算，拖动取消恢复原值。
- **复测**：双业务数据在真实 React 及普通 HTML 页面操作；独立宿主 540/390/320/260px、减少动态效果、主题变量覆盖、键盘及触屏。见 [reusable-catalog-smoke.py](../../../tests/reusable-catalog-smoke.py) 与 [reusable-gestures.py](../../../tests/reusable-gestures.py) 手势回调脚本。未验证原生 Safari / Firefox。
