# Balance Rail · Original

将固定总额度分给多项；**拖动分界而非独立滑杆，相邻两项等量交换、总量守恒，最低限额直接表现为手柄行程限制。** 使用整数数量与真实受控状态，不自动改写输入数据。比独立滑杆组合更便于理解一次调整对另一项的影响。

**三个真实产品插槽**：Vercel 团队预算的项目分配编辑器、广告平台多渠道预算分配、AI 工作区的不同任务资源配额管理（建议接入位置，并非已有功能）。

## 查重 / API 校准

- [Animate UI primitives](https://animate-ui.com/docs/primitives)：Slider 等成熟控件可表达独立标量或范围，本件控制相邻分区间的额度迁移。
- [Motion-Primitives](https://motion-primitives.com/docs) / [Disclosure](https://motion-primitives.com/docs/disclosure)：调研可控状态和回调模式，避免内部业务状态写死。
- [Magic UI](https://magicui.design/docs/components/animated-list) / [Cult UI](https://www.cult-ui.com/docs/components/halo-notification)：核对常见动效呈现、组件数据约定；本件不是营销演示。
- [React Bits](https://reactbits.dev/) / [Fancy Components](https://www.fancycomponents.dev/components)：核对交互效果目录，避免单纯拖拽装饰或媒体轮播。
- [Vercel Spend Management](https://vercel.com/docs/spend-management)：项目和团队可配置预算，证明实际分配槽位；不声称 Vercel 使用此分配控件。
- 本库 Crest/Range Echo 是单值与时间窗；Balance Rail 是总额恒定且受约束的相邻交换。六站公开目录及仓库当前作品未见同一机制；不声称全球首创。源码从零实现。

## React（资源场景，不同于默认营销渠道）

```tsx
import {useState} from "react"
import {BalanceRail, type Allocation} from "./BalanceRail"

const resources:Allocation[]=[
 {id:"cpu",label:"Compute",minimum:8},
 {id:"storage",label:"Storage",minimum:8},
 {id:"network",label:"Network",minimum:4}
]
function ResourceBudget(){
 const [allocation,setAllocation]=useState([32,20,12])
 return <BalanceRail items={resources} value={allocation} onChange={setAllocation}
   label="Resource allocation" unit="GB" onCommit={v=>console.log(v)} />
}
```

| Props | 用途 |
| --- | --- |
| items | 必填；至少两项，唯一 id、label、可选非负整数 minimum |
| value / defaultValue | 受控 / 非受控整数数组；总量取这些值之和，须大于零 |
| onChange(value) | 拖动或键盘变化时实时回调 |
| onCommit(value) | 松手或键盘提交；pointercancel 回滚，不提交 |
| label / unit | 可见名称、可选单位；百分比可用 % |
| step | 正整数步长，默认 1；边界可裁到最低额 |
| disabled, className, style | 禁用、局部扩展 |

建议 2–4 项并让常见值有足够可触达的比例；特别多项或多个零宽分段的相邻手柄可能靠得过近，键盘仍可分别聚焦，复杂分配适合宿主提供更宽容器。无效输入显示错误，避免自动分配或覆盖用户真实数据。

## HTML（同源组件）

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/trials/balance-rail/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/trials/balance-rail/embed.js"></script>
<md-balance-rail label="Resource allocation" unit="GB"
  value='[32,20,12]'
  items='[{"id":"cpu","label":"Compute","minimum":8},{"id":"storage","label":"Storage","minimum":8},{"id":"network","label":"Network","minimum":4}]'></md-balance-rail>
<script>
  document.querySelector('md-balance-rail').addEventListener('balance-commit', e => console.log(e.detail.value))
</script>
```

属性 `items`、`value` 接收 JSON；也可通过升级后的元素 `items`、`value` 属性设置数组。`balance-change`（可取消）与 `balance-commit`（detail.value）均冒泡。不拦截 change 时元素自动更新自身状态。键盘左右、上下、Home/End 对应增减及最低/最高边界。触摸中断回滚。

## CSS 变量换肤

`--md-surface`、`--md-fg`、`--md-muted`、`--md-border`、`--md-accent`、`--md-secondary`、`--md-tertiary`、`--md-radius`。覆盖组件外层变量即可，无全局 CSS；字体继承。默认配色以三个相邻色块区分分配，关键值另有文字表达。

## Design Review

- 比较独立滑杆与可移分界：选择分界形态，用户清楚看到增量来自相邻项目，其他项不变。默认三项在独立色块中呈现。
- 首版在极窄分区内百分比可能被手柄盖住；小于 78px 隐藏分区内数字，图例仍保留精确数量。拖动立即更新，不让视觉滞后于真实值；键盘提供极值与步进。
- 两套业务数据在 React 与 HTML 实际替换；测试总量、最低值、键盘、触屏、中断回滚、禁用与无效输入。1440 / 390 / 320px 真实 React 和 HTML 共 6 组；独立宿主 540 / 390 / 320 / 260px，暗色变量覆盖、溢出、宿主样式隔离通过。未实测原生 Safari / Firefox。具体脚本 [dual-track-smoke.py](../../tests/dual-track-smoke.py)。
