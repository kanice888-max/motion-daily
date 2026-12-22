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
- 首版在极窄分区内百分比可能被手柄盖住；小于 78px 隐藏分区内数字，图例仍保留精确数量。分界重合时错层独立呈现。拖动立即更新，不让视觉滞后于真实值；键盘提供极值与步进。
- 两套业务数据在 React 与 HTML 实际替换；测试总量、最低值、键盘、触屏、中断回滚、禁用与无效输入。1440 / 390 / 320px 真实 React 和 HTML 共 6 组；独立宿主 540 / 390 / 320 / 260px，暗色变量覆盖、溢出、宿主样式隔离通过。未实测原生 Safari / Firefox。具体脚本 [dual-track-smoke.py](../../tests/dual-track-smoke.py)。


## Design Review · 2026-12-23 复测

保留旧版 791f917 的十项评分（仅作旧标准对照，不与新标准直接比较）：交互（入口/结果/边界/恢复）｜动效（目的/连续/收尾）｜布局（主次/间距/适配）。

| 验收 | 交互 /40 | 动效 /30 | 布局 /30 | 总分 |
|---|---|---|---|---|
| 修改前 | 5/10/5/10 = 30 | 10/10/10 = 30 | 10/8/5 = 23 | 83 |
| 本轮（旧标准） | 10/10/10/10 = 40 | 10/8/10 = 28 | 10/10/8 = 28 | 96 |

- 实际差距与修改复测：旧版 [50,0,50] 时同坐标 44px 手柄被覆盖。根据轨道实测宽度分配错层，冲突状态显示编号和相邻对，拖动中固定层数，松手重新计算。首条和第二条都可实际触控增大零值区间；总量/最低值不变。密集边界需要额外垂直空间，松手层数重算时有轻微布局变化（连续、适配各扣 2 分）。
- 轨道校验：原创：相邻转移、总量守恒、最低额约束，动态错层是真实操作入口而非装饰。已有三插槽和六站参考保留。
- 四道否决题复核：更换第二套不同业务数据通过；README 已列三处产品插槽；真实状态/数据及回调可由宿主注入（React / HTML，无需修改源码）；已标注轨道并比较参考站/历史作品。
- 验收范围：真实 React 和 HTML 演示 1440 / 390 / 320px；键鼠、触屏和移动减少动态效果；实际 260px 独立容器、长中文/英文数据与 CSS 主题覆盖。测试脚本 [dot-trials-review.py](../../tests/dot-trials-review.py)、[dual-track-smoke.py](../../tests/dual-track-smoke.py)。未验证原生 Safari / Firefox、真实后端系统与读屏应用。分数为上述场景的设计复审，不是跨所有环境的绝对质量保证。
- 结论：修改前未达90 分；本轮在旧标准的已测试范围达到 90 分线，仍按用户指示保留隔离试验，不加入正式 catalog。

### 最新评分（AGENTS.md 2d38d48，20 项）

遵循新表顺序，原始分 10/8/5/0，原始分小计÷2。前三组和视觉组使用真实桌面/移动截图、长内容、浅暗色状态及关键帧；非跨平台保证。

| 维度 | 原始分 | 实得 |
|---|---|---:|
| 交互（25） | 10 / 10 / 10 / 10 / 10 | 25 |
| 动效（15） | 10 / 8 / 10 | 14 |
| 布局（15） | 10 / 10 / 8 | 14 |
| 视觉美感（20） | 10 / 8 / 8 / 10 | 18 |
| 设计质感（15） | 10 / 10 / 10 | 15 |
| 创意表现（10） | 10 / 10 | 10 |
| **总分** | | **96/100** |

扣分依据：连续响应：碰撞层数在松手后重算，有轻微位移；内容适配：大量相近边界需要更多纵向空间；色彩：多分区品牌色需额外覆盖 secondary/tertiary；造型：极窄分界切换数字编号比默认握把稍繁复。实际 50/0/50 的两个手柄分别命中、拖动、总量守恒通过。

结论：在上述真实测试范围内达到评分线；保留试验状态，不加入正式作品目录。
