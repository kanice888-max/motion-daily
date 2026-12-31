# 滑行排序表 Sort Glide

轨道：core（实用基础款）· 分类：data · 创作日：2027-01-01

可排序数据表：点表头换一种排法时，每一行滑行到新名次而不是瞬跳，当前排序列整列染色，名次徽章随行一起走。排序是后台、榜单、报表里最高频的操作之一，普通表格重排后用户要重新找刚才那一行；滑行让眼睛能追踪每一行的去向，整列染色让「现在按什么排」一眼可见。

## 落地位置（明天就能放进去）

1. 电商/门店后台的商品、门店销量榜：按销量、库存、评分切换排序，行滑行换位。
2. 内容平台的文章/视频数据列表：按播放量、完播率、发布时间排序。
3. 运营报表的渠道对比表：按转化率、花费、新增排序，整列染色标出当前口径。

## 候选与淘汰

- 滑行排序表（data / core，采用）：库内无可排序表格，槽位高频，状态变化本身即动效。
- 翻面信息卡（cards / core，淘汰）：与 Dot 的 Pivot Plate（两面信息牌翻面）机制骨架相同。
- 手风琴展开（layout / core，淘汰）：与近几日 layout 作品（Breadcrumb Fold）同类，且展开动画的辨识度弱。

查重：查 catalog 全部 57 件与 trials，data 类已有 Split Bar、Anchor Scrub、Mosaic Dive、Common Window、Change Beacon 等，无可排序表格、无 FLIP 行换位机制。独立编写，未复制任何组件库源码或样式。

灵感来源：独立构思。定题前按规则抽取 Motion Radar 抽象卡 8 张（2026-12-25-03、2026-12-25-01、2026-12-31-04、2026-12-29-04、2027-01-01-01、2026-12-24-06、2026-12-26-05、2026-12-24-03）浏览，未采用其中规律，未查原作、素材库或源码。

配色理由：账本蓝取自报表/账本的冷静可信感——白纸面、墨蓝字、排序列淡蓝染色像在账本上划出的重点列；另备墨夜（深色后台）与松绿（清新运营面板）。

## React 接入

```tsx
import { SortGlide, type SortGlideColumn, type SortGlideRow } from "./SortGlide"

const columns: SortGlideColumn[] = [
  { key: "batch", label: "烘焙批次", align: "left" },
  { key: "moisture", label: "含水率", format: "percent" },
  { key: "score", label: "杯测分", format: "decimal" },
]
const rows: SortGlideRow[] = [
  { id: "c1", batch: "云岭 · 一月批", moisture: 0.104, score: 86.5 },
  { id: "c2", batch: "河谷 · 一月批", moisture: 0.098, score: 88.0 },
]

<SortGlide
  columns={columns}
  rows={rows}
  caption="咖啡豆烘焙批次排序表"
  defaultSortKey="score"
  onSortChange={sort => console.log(sort.key, sort.dir, sort.order)}
/>
```

受控用法：传 `sortKey` + `sortDir`，在 `onSortChange` 里更新宿主状态（演示页即受控）。`order` 是排序后的行 id 数组，宿主可直接用于导出或联动图表。

## HTML 接入

```html
<link rel="stylesheet" href="embed.css">
<md-muse-sort-glide data-props='{"columns":[{"key":"title","label":"书名","align":"left"},{"key":"sales","label":"本周销量","format":"number","suffix":" 本"}],"rows":[{"id":"b1","title":"山外有山","sales":412},{"id":"b2","title":"海岛来信","sales":351}],"sortKey":"sales"}'></md-muse-sort-glide>
<script src="embed.js"></script>
<script>
  document.querySelector("md-muse-sort-glide")
    .addEventListener("sort-change", e => console.log(e.detail)) // { key, dir, order }
</script>
```

`el.setProps(next)` 原位更新，`el.props = next` 复位，`el.replay()` 翻转当前排序重播滑行。宿主在元素上设置 `--md-sg-*` 变量（内联或 class）即可换肤。

## Props

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `columns` | `SortGlideColumn[]` | 必填 | 列定义：key、label、align、sortable、format、suffix |
| `rows` | `SortGlideRow[]` | 必填 | 行数据，每行须有稳定 `id` |
| `caption` | `string` | — | 表格无障碍名称（视觉隐藏 caption） |
| `sortKey` / `sortDir` | `string` / `"asc" \| "desc"` | — | 受控排序列与方向 |
| `defaultSortKey` / `defaultSortDir` | 同上 | 首个可排序列 / `"desc"` | 非受控初始排序 |
| `onSortChange` | `(sort) => void` | — | 排序变化回调，含排序后 id 顺序 |
| `scheme` | `"ledger" \| "ink" \| "pine"` | `"ledger"` | 配色 |
| `density` | `"comfortable" \| "compact"` | `"comfortable"` | 行密度 |
| `duration` | `number` | `550` | 行滑行时长（ms） |
| `showRank` | `boolean` | `true` | 名次徽章列 |
| `emptyText` | `string` | `"暂无数据"` | 空数据文案 |

列 `format`：`text` / `number`（千分位）/ `money`（¥）/ `percent`（0–1 小数）/ `decimal`（一位小数），`suffix` 追加单位。字符串列按中文拼音/数字自然序排序，数值列按数值，排序稳定。

## CSS 变量

| 变量 | 默认（ledger） | 用途 |
| --- | --- | --- |
| `--md-sg-surface` | `#fbfcfe` | 表格底色 |
| `--md-sg-ink` | `#1c2733` | 主文字 |
| `--md-sg-muted` | `#6b7a89` | 表头与次要文字 |
| `--md-sg-border` | `#e2e8f0` | 分隔线与外框 |
| `--md-sg-accent` | `#2563eb` | 排序列强调与前三名徽章 |
| `--md-sg-sorted-bg` | `#ecf2fd` | 排序列染色 |
| `--md-sg-hover-bg` | `rgba(28,39,51,.035)` | 行悬停 |
| `--md-sg-rank-bg` | `#eef2f7` | 名次徽章底 |
| `--md-sg-radius` | `14px` | 外框圆角 |
| `--md-sg-row-pad` | `11px` | 行上下内边距 |

覆盖 3–5 个变量即可适配深色或品牌主题（演示页「深色」即变量覆盖，未切换 scheme）。

## Design Review

环境：本地构建 dist，Playwright Chromium，桌面 1280×900、窄屏 390×780（触摸模拟）、reduced-motion 模拟；详情页、HTML 演示、Muse 列表预览、独立 HTML 宿主（双实例 + class 变量换肤 + 空数据）四处实测，自动化断言 21/21 通过，无控制台错误。演示数据全部虚构（书店、影城、咖啡批次均为编造）。

四道否决题：①换数据——demo 书店畅销与影院票房两套、README 咖啡批次第三套，交互与结构均成立，通过。②三插槽——见上「落地位置」，通过。③零改码——只用 columns/rows/回调接入，宿主经 onSortChange 与 sort-change 事件拿到排序结果并实际使用（演示页受控回写），通过。④轨道校验——core，成熟排序表模式独立编写，滑行换位与整列染色为细节打磨，通过。

两项强制质量：本体独立可用（数据/列/排序状态全由宿主经公开接口传入，组件内无演示数据与假定时器）；视觉完整精致（首帧名次、排序列、方向箭头层级清楚，滑行中行不重叠错位到不可读，落点稳定）。

量化评分（20 项原始分，10/8/5/0）：

- 合理的交互 30：10、10、10、8、10、10 → 29（极值项扣分：重复 id 未做防御，长文本靠省略号）
- 动效流畅性与连续性 25：10、10、10、8、10 → 24（快速反向靠取消动画从视觉位置接续，极端连点仍有轻微跳感）
- 内容可读性与布局适配 20：10、10、8、10 → 19（超长列名在窄屏可能挤压数值列）
- 可用性与无障碍 15：10、8、10 → 14（触屏为模拟验证，非真机）
- 工程质量与复用性 10：10、10 → 10

技术原分 96，创新分 3（行滑行追踪 + 整列染色明显改善高频排序操作），综合总分 96 × 0.95 + 3 = **94.2**。

独立设计评审：视觉美感——可接受（账本蓝克制干净，排序列染色是唯一强调）；设计质感——优秀（名次徽章、等宽数字、方向箭头双三角明暗符合表格语义）；创意表现——可接受（core 轨以完成度为主，滑行是恰当的亮点）；动效美感——优秀（带轻微过冲的落定像纸片滑到位，快速反向不积压）。

视觉效果评审子智能体：初审「修完再过」5 条（中间帧行消失/数字叠压、390px 评分列裁切、落点色块错位、配色外卡不跟随、duration 上限够不到），逐条修复后复审仍指出中间帧半截字形；最终改为排序列不透明实色 + 覆盖隐藏（被穿越行整行隐藏、脱离后整行回来，覆盖率按单元格 rect 判定），复核通过。playground 三字段与三预设逐项实测均即时可见，列表预览可直接点表头排序。

已知限制：行数很多（>100）时全行 FLIP 动画成本上升，建议宿主分页；重复 id 会导致动画映射错位；真机触摸与 Safari/Firefox 未验证。

源码：`SortGlide.tsx`、`sort-glide.css`、`demo.tsx`、`embed.tsx`、`Example.tsx`。依赖 react / react-dom ≥ 18，无其他运行时依赖。
