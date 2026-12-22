# Notice Ledger · Core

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
