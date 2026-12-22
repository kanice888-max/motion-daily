# Quiet Toast

- **轨道**：`core` 实用基础款 · 分类 `feedback` · Muse 隔离试验
- **槽位**：操作完成后的非阻塞反馈——保存、发布、删除撤销、同步失败重试。

一句话：用户刚完成一个操作，手不用离开当前任务，右下角（宿主定位）出现一条安静的通知；悬停或聚焦即暂停倒计时，向右滑或点 × 关闭，有撤销/重试时一键处理。

## 落地四问

1. **放哪**：SaaS 后台、编辑器、电商商家端等任何「操作后给确认」的界面角落。
2. **谁用**：所有用户，每天多次；删除、保存、发布后都会遇到。
3. **替代什么**：替代打断式弹窗确认和无反馈的静默成功；可逆操作用「先执行 + 撤销窗口」代替事前确认。
4. **为什么采用**：数据驱动接口（`items` + 回调），宿主只管状态数组；暂停倒计时避免读到一半消失，滑动关闭符合移动端习惯。

## 三个上线位置

1. 文档/表格编辑器：保存成功、版本恢复、分享链接已复制。
2. 电商商家后台：商品已上架、批量改价完成、库存同步失败重试。
3. 部署/CI 控制台：发布成功、构建失败、回滚完成。

## 调研与查重

- Animate UI Toast：成熟的堆叠、滑动关闭与底部进度条做法，API 以命令式 manager 为主。https://animate-ui.com/docs/primitives/base-ui/toast
- Cult UI Halo Toast：Sonner 之上的玻璃拟态强调版，偏品牌展示。https://shadcn-explorer.inaridiy.com/c/cult-ui/halo-toast
- React Bits Swipe Toast（经索引核对）：单条下滑关闭 + 倒计时细线。https://devlibraries.com/components/animated/toast
- 本件取舍：不做玻璃发光、不做命令式全局单例；用受控 `items` 数组贴合 React 状态流，补齐悬停/聚焦暂停、溢出计数与滑动关闭，默认视觉克制可换肤。独立编写，未复制任何源码。

## API

```tsx
import { QuietToast, type QuietToastItem } from "./QuietToast"

// 第二套业务数据（电商）：与 demo.tsx 的 SaaS 部署场景不同
const [items, setItems] = useState<QuietToastItem[]>([
  { id: "ship", title: "订单 #8821 已发货", description: "顺丰 SF123456 · 预计明天送达", tone: "success", actionLabel: "查看物流" },
  { id: "stock", title: "库存同步失败", description: "3 件商品数量未更新", tone: "error", actionLabel: "重试", duration: 0 },
])

<QuietToast
  items={items}
  maxVisible={3}
  defaultDuration={5200}
  onDismiss={(id, reason) => setItems(prev => prev.filter(t => t.id !== id))}
  onAction={id => console.log("action", id)}
/>
```

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `QuietToastItem[]` | 必填 | `{ id, title, description?, tone?, actionLabel?, duration? }`，`duration: 0` 不自动消失 |
| `maxVisible` | `number` | `3` | 同时显示上限，超出显示「还有 N 条」 |
| `defaultDuration` | `number` | `5200` | 默认自动关闭毫秒 |
| `ariaLabel` | `string` | `"通知"` | 区域无障碍名称 |
| `onDismiss` | `(id, reason) => void` | — | reason：`timeout / close / swipe / action` |
| `onAction` | `(id) => void` | — | 点击撤销/重试等动作按钮 |

HTML：`<md-muse-quiet-toast items='[{"id":"a","title":"已保存","tone":"success"}]'></md-muse-quiet-toast>`，事件 `quiet-toast-dismiss` / `quiet-toast-action`（`detail` 带 id 与 reason）。也可通过元素属性 `el.items = [...]` 赋值。

| `style` | `CSSProperties` | — | 宿主换肤入口，覆盖 `--md-qt-*` 变量 |

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-qt-surface` | `#ffffff` | 卡片背景 |
| `--md-qt-fg` | `#1c1e24` | 主文字 |
| `--md-qt-muted` | `#6b7280` | 次级文字 |
| `--md-qt-border` | `rgba(20,24,40,.1)` | 边框 |
| `--md-qt-accent` | `#2456d6` | 动作按钮、进度线、info 标记 |
| `--md-qt-success/warning/error` | 绿/黄/红 | 语义标记 |
| `--md-qt-radius` | `14px` | 圆角 |
| `--md-qt-shadow` | 柔和双层 | 投影 |

## 四道否决题

- **换数据**：通过。demo 用 SaaS 部署/删除场景，README 用电商发货/库存场景，结构不变。
- **三插槽**：通过。编辑器、商家后台、CI 控制台。
- **零改码接入**：通过。只靠 `items` 与两个回调接入真实状态。
- **轨道校验**：`core`。成熟模式独立编写，补齐暂停、滑动、溢出与无障碍（`role=status/alert`、焦点暂停）。

## Design Review

- **设计取舍**：第一眼先看到语义圆点 + 标题，动作按钮在右侧，关闭按钮安静退后；不加次级说明标签，布局自己说明。底部 2px 生命线只在自动关闭时出现，悬停暂停时同步停住。
- **实际差距**：初版进度线与计时器在暂停后不同步；实测还发现宿主在外层覆盖 CSS 变量被组件默认值盖住、换肤不生效。
- **修改与复测**：进度线改 `animation-play-state` 与计时器同暂停；新增 `style` 入口注入变量覆盖，暗色变量实测生效；标题允许换行、按钮不收缩。同条件复测见测试结果。
- **换肤与异构复测**：demo 内置暗色变量切换（覆盖 5 个变量）；第二套电商数据在测试脚本中实际渲染验证。
- **验收范围**：桌面 1440 / 手机 390、React 页与 demo.html、键盘聚焦暂停、滑动关闭、reduced-motion。未验证真实触屏设备手感。
