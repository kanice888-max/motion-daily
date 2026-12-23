# Notice Ledger · Core

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

高频业务消息的紧凑通知栈。折叠显示最新一条，后面的薄层暗示还有内容；展开才显示全部，宿主决定增加、清除和更新通知。不做虚假通知流。

**三个产品插槽**：Linear 项目详情侧栏的任务更新、Vercel 部署页的状态提醒、Shopify 商家后台的订单及库存通知（用途建议，非这些产品现有实现）。

## 查重 / API 校准

- [Animate UI Notification List](https://animate-ui.com/docs/components/community/notification-list)：证明可折叠通知堆叠是成熟 Core 槽位；这里重新编写面向真实数据的 API，不复用样式或代码。
- [Motion-Primitives Disclosure](https://motion-primitives.com/docs/disclosure)：参考可控展开与回调分离。
- [Magic UI Animated List](https://magicui.design/docs/components/animated-list)：展示类列表以定时显露为主，本件不自行造消息。
- [Cult UI Halo Notification](https://www.cult-ui.com/docs/components/halo-notification)：内联、按条清除的业务模式。
- [React Bits](https://reactbits.dev/) 与 [Fancy Components](https://www.fancycomponents.dev/components)：查阅动效库的交互范式；避免用大量动效包装普通消息。
- [Linear Inbox](https://linear.app/docs/inbox)：真实业务中通知可独立操作。保持在窄侧栏可读、键盘可用。

## React（电商数据，区别于默认工作区）

```tsx
import {useState} from "react"
import {NoticeLedger, type NoticeItem} from "./NoticeLedger"

const initial:NoticeItem[]=[
  {id:"1024",title:"订单已付款",description:"¥399.00",tone:"success"},
  {id:"inventory",title:"库存不足",description:"M 码剩余 2 件",tone:"warning"}
]
function OrderNotices(){
 const [items,setItems]=useState(initial)
 return <NoticeLedger label="订单消息" items={items}
   onDismiss={id=>setItems(v=>v.filter(item=>item.id!==id))}
   emptyText="暂无消息" />
}
```

| Props | 用途 |
| --- | --- |
| items, label | 必填；外部通知列表和可见组名 |
| item.id/title | 唯一标识和标题；description/tone/time/dismissible 可选 |
| expanded / defaultExpanded | 受控展开 / 非受控初值（默认 false） |
| onExpandedChange | 展开状态回调 |
| onDismiss(id) | 由宿主处理清除；不传则不显示清除操作 |
| emptyText, disabled | 空状态说明和禁用操作 |
| className, style | 局部扩展 |

## HTML（同一实现）

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/trials/notice-ledger/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/trials/notice-ledger/embed.js"></script>
<md-notice-ledger label="订单消息" items='[{"id":"1024","title":"订单已付款","tone":"success"},{"id":"inventory","title":"库存不足","tone":"warning"}]'></md-notice-ledger>
<script>
  document.querySelector('md-notice-ledger').addEventListener('notice-dismiss', e => console.log(e.detail.id))
</script>
```

属性 `items` 接受 JSON，元素升级后可直接设置 `element.items = newItems`；`expanded`、`disabled` 为布尔属性。事件 `notice-expand`（detail.expanded）/ `notice-dismiss`（detail.id）可冒泡、可取消；默认更新本地数据，调用 preventDefault 便可由宿主自行处理。

## 换肤（只作用于组件）

`--md-surface`、`--md-fg`、`--md-muted`、`--md-border`、`--md-accent`、`--md-radius`；可选状态 `--md-success`、`--md-warning`、`--md-error`。例如在元素上设置 `style="--md-surface:#242831;--md-fg:#fff;--md-muted:#c7c9d2;--md-border:#66707c;--md-accent:#9aabff"`。默认继承宿主字体。

## Design Review

- 比较浮层卡片与内联堆叠；后者更适合工具栏、侧栏与消息区域且不会覆盖业务内容。用层叠边缘暗示折叠，不加重复说明。
- 初版清除最后一条后焦点可能落空；改为移动至下一条可用按钮或组件自身。已存在的条目移位使用短时布局差量动画；减少动态效果时即时呈现。
- 两套不同业务数据分别在 React 示例和 HTML 元素中实测；1440 / 390 / 320px 共 6 组，独立宿主 540 / 390 / 320 / 260px、暗色变量覆盖、长文案、禁用态、空态及宿主样式隔离通过。未实测原生 Safari / Firefox。参考测试脚本 [dual-track-smoke.py](../../tests/dual-track-smoke.py)。


## Design Review · 2026-12-23 复测

保留旧版 791f917 的十项评分（仅作旧标准对照，不与新标准直接比较）：交互（入口/结果/边界/恢复）｜动效（目的/连续/收尾）｜布局（主次/间距/适配）。

| 验收 | 交互 /40 | 动效 /30 | 布局 /30 | 总分 |
|---|---|---|---|---|
| 修改前 | 10/10/10/10 = 40 | 10/8/10 = 28 | 10/10/10 = 30 | 98 |
| 本轮（旧标准） | 10/10/10/10 = 40 | 10/10/10 = 30 | 10/10/10 = 30 | 100 |

- 实际差距与修改复测：旧版收起会卸载后续条目，再展开重放进入动画。改后保留节点，隐藏条目 inert，网格高度/透明过渡可反向；快速切换同一 DOM 实例、最终三条可见，焦点恢复/清空/长文案、独立宿主和减少动态效果通过。所列场景未见明显扣分项。
- 轨道校验：Core：实用通知堆叠/内联清除、独立数据和回调、焦点恢复；已有三插槽和六站参考保留。
- 四道否决题复核：更换第二套不同业务数据通过；README 已列三处产品插槽；真实状态/数据及回调可由宿主注入（React / HTML，无需修改源码）；已标注轨道并比较参考站/历史作品。
- 验收范围：真实 React 和 HTML 演示 1440 / 390 / 320px；键鼠、触屏和移动减少动态效果；实际 260px 独立容器、长中文/英文数据与 CSS 主题覆盖。测试脚本 [dot-trials-review.py](../../tests/dot-trials-review.py)、[dual-track-smoke.py](../../tests/dual-track-smoke.py)。未验证原生 Safari / Firefox、真实后端系统与读屏应用。分数为上述场景的设计复审，不是跨所有环境的绝对质量保证。
- 结论：修改前达90 分；本轮在旧标准的已测试范围达到 90 分线，仍按用户指示保留隔离试验，不加入正式 catalog。

### 最新评分（AGENTS.md 2d38d48，20 项）

遵循新表顺序，原始分 10/8/5/0，原始分小计÷2。前三组和视觉组使用真实桌面/移动截图、长内容、浅暗色状态及关键帧；非跨平台保证。

| 维度 | 原始分 | 实得 |
|---|---|---:|
| 交互（25） | 10 / 10 / 10 / 10 / 10 | 25 |
| 动效（15） | 10 / 10 / 10 | 15 |
| 布局（15） | 10 / 10 / 10 | 15 |
| 视觉美感（20） | 10 / 10 / 8 / 10 | 19 |
| 设计质感（15） | 10 / 8 / 10 | 14 |
| 创意表现（10） | 8 / 10 | 9 |
| **总分** | | **97/100** |

扣分依据：造型与字体：时间/关闭图标相对小，虽有 44px 热区但视觉存在感较弱；材质与层次：收起后的堆叠纸层较浅，远看不够明确；独立设计判断：属于成熟通知栈方案，主要改良在保留节点、连续过渡与焦点恢复，不强求原创机制。其他项：快速反向保留同一 DOM、触屏清除及长文案实测通过。

结论：在上述真实测试范围内达到评分线；保留试验状态，不加入正式作品目录。


## 正式入库完整验收 · 2026-12-23

用户明确选择本件从既有隔离试作补收录。原日期和旧地址保留；基准 `ae78617`，按最新 `f62832f` 规则执行。先保存真实基准画面，逐项核对实际使用，独立审核的本体与视觉问题修改后同条件复测；不把审美偏好折算为技术分。

**修改：** 叠层数按真实剩余条数 min(2,n−1)；剩一条或空态移除箭头/禁用展开；极窄换行时间/删除区，避免文案宽为0；暗色回退按真实宿主适配，不改变原通知栈视觉。

- 实际 React / HTML 站点与两个不同结构独立宿主：1440桌面与390模拟真触控，第二套中文/英文和窄侧栏主题变量；8组本件测试通过，额外两种屏宽实测正常状态、极值、连续调整、中断/恢复（视觉型按等价动作）、空值/禁用适用情形、卸载/再次挂载、多实例ID与样式隔离。真实独立审稿员分别核对原版、改版默认/动作/末态与裸本体。
- 额外连续操作帧样本 86 帧，P95 16.7ms 左右，最大16.8ms 左右（仅 Dot 云端 Chromium 本次观测，不代表所有硬件）；减少动态效果支持。实际记录见 `tests/six-promote-review.py`、`tests/six-promote-states.py`、`tests/six-promote-frames.py`。
- **复现：** `npm run build` 后 `CHROMIUM_BIN=/tmp/chromium python tests/six-promote-review.py`，再运行 states、frames 脚本。测试生成两种独立宿主，正式/旧别名源码同源。未验证 Safari/Firefox、全部硬件或真实读屏应用；交互等价项以实际 DOM/键鼠/触屏和语义验证计分。

| 维度（总规范原始顺序） | 原始分 | 实得 |
| --- | --- | ---: |
| 合理交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 内容可读性与布局适配 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程质量及复用 | 10 / 10 | 10 |
| **总分** | 20 项原始分各除以二相加 | **100/100** |

扣分与边界：120px 极窄标题区实测65px，展开/删除正常；所测范围无可复现扣分。

四道否决题：①真实内容/参数可替换；②分别实际用两种结构的 React 与 HTML 宿主；③公开参数/样式变量即可，裸本体无需移除业务界面或覆盖私有样式；④原轨道、设计独立性与两库查重已核对。四道通过。用户批准仅此件补收录，不新增其他每日创作名额。

### 本版本独立视觉审核

独立复审：本体和视觉 PASS。原2条却显示3层纸张的因果错误已修复；3→2→1→0实际折叠、删除与箭头匹配。120px暗色描述对比由2.68:1到8.26:1，状态图标对局部背景5.16–6.35:1；浅底描述6.74:1。
