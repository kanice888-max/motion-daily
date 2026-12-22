# Spine Index · Original · 权重书脊鱼眼目录

按新规则（**熟悉槽位 × 原创机制 × 干净 API**）创作：重做每天最常见的“文档目录 / 章节列表”，不用千篇一律的等高文字链接。

## 原创机制与痛点

- **槽位（日常高频）**：文档目录（TOC）、设置页大纲、视频/播客章节列表、API 参考侧边栏。
- **机制（区别于 6 大参考站）**：
  1. **真实权重编码为书脊长度**：每条刻度的基础宽度由 `weight`（字数、时长或条目数）决定，读标题前先一眼看懂“整份文档的体量结构”；
  2. **高斯鱼眼连续扫选**：指针滑过或手指拖动时，当前刻度及邻近刻度沿高斯曲线伸长，标题轻移；按下时锁定各章节命中中心，让视觉伸展不会改变本次扫选的目标位置；
  3. **章节内进度游标**：当前激活刻度的线条上直接落着一颗进度圆点（`progress: 0–1`），无需额外进度条就能知道“我在这一章读到哪了”。

## 3 个真实上线插槽

1. **技术文档 / 知识库侧边 TOC**（配合 `hidePreview` 嵌入窄栏）
2. **长文章 / 报告阅读器章节导航**（实时绑定滚动进度到 `progress`）
3. **视频 / 播客课程章节播放器目录**（`weight` 传章节分钟数）

## React + TypeScript（异构示例：API 文档侧栏）

```tsx
import { useState } from "react"
import { SpineIndex } from "./SpineIndex"

const API_SECTIONS = [
  { id: "auth", label: "Authentication", weight: 420, meta: "3 endpoints" },
  { id: "orders", label: "Orders", weight: 1580, meta: "12 endpoints" },
  { id: "webhooks", label: "Webhooks", weight: 760, meta: "5 events" },
]

export function SidebarToc() {
  const [section, setSection] = useState("orders")
  return (
    <SpineIndex
      items={API_SECTIONS}
      value={section}
      progress={0.62}
      hidePreview
      onValueChange={setSection}
    />
  )
}
```

## 普通网页嵌入

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-spine-index progress="0.45"></md-spine-index>
<script>
  const spine = document.querySelector("md-spine-index")
  spine.items = [
    { id: "a", label: "前言", weight: 200, meta: "2 min", content: "概述核心目标" },
    { id: "b", label: "核心架构", weight: 1200, meta: "12 min", content: "详解组件解耦" }
  ]
  spine.value = "b" // 宿主同步阅读位置
  spine.addEventListener("spine-change", e => console.log(e.detail.id))
</script>
```

## CSS 主题变量

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `--md-si-surface` | `#ffffff` | 预览卡片与游标描边底色 |
| `--md-si-fg` / `--md-si-fg-muted` | `#18181b` / `#71717a` | 主/次文字色 |
| `--md-si-accent` | `#193ecd` | 激活刻度与进度游标色 |
| `--md-si-rib` | `rgba(24,24,27,0.28)` | 未激活刻度基础色 |
| `--md-si-border` | `rgba(24,24,27,0.11)` | 卡片与分隔线颜色 |
| `--md-si-radius` | `16px` | 预览卡片圆角 |


`items`（实际章节，无内置示例）、`value`（受控）/ `defaultValue`（非受控）、`progress`、`disabled`、`emptyText`、`hidePreview`、`onValueChange`。HTML 支持 `items` 属性或属性值 JSON、`.value` 属性和 value 特性、disabled、hide-preview、empty-text，`spine-change` 可取消，宿主自行决定是否接受导航。ID 作用域按实例隔离。

容器不足约 490px 时使用上下栅格，预览长文允许滚动；触屏刻度列表每行至少 40px，空态明确显示。通用 `--md-surface` / `--md-fg` / `--md-accent` / `--md-border` / `--md-radius` 可从宿主继承，专用变量任选覆盖。


## Design Review · 2026-12-23 复测

保留旧版 791f917 的十项评分（仅作旧标准对照，不与新标准直接比较）：交互（入口/结果/边界/恢复）｜动效（目的/连续/收尾）｜布局（主次/间距/适配）。

| 验收 | 交互 /40 | 动效 /30 | 布局 /30 | 总分 |
|---|---|---|---|---|
| 修改前 | 8/5/5/10 = 28 | 10/10/10 = 30 | 5/5/5 = 15 | 73 |
| 本轮（旧标准） | 10/10/10/10 = 40 | 10/10/10 = 30 | 10/8/8 = 26 | 96 |

- 实际差距与修改复测：旧版 HTML value 无法重置选中，disabled 无效，260px 预览逐字纵排。改后受控属性/禁用/空态通过，独立宿主 260px 可完整纵向堆叠，深色轨道与预览一致。窄列表标题限两行，完整标题在预览/可访问名称中；只使用 hidePreview 时超长标题仍可能截断，长预览需要独立滚动（间距、适配各扣 2 分）。
- 轨道校验：原创：真实权重映射刻度长度，鱼眼响应固定命中区，章内进度与宿主同步。文档/课程两组场景。- 比较：[Animate UI 原语](https://animate-ui.com/docs/primitives)、[Motion-Primitives 对话框](https://motion-primitives.com/docs/morphing-dialog)、[Magic UI Dock](https://magicui.design/docs/components/dock)、[Cult UI 组件目录](https://www.cult-ui.com/docs/components/dynamic-island)、[React Bits](https://reactbits.dev/)、[Fancy Components](https://www.fancycomponents.dev/components)。比较的是槽位与 API、操作/物理机制，不搬运实现。现有仓库中 Echo Gate 使用节奏验证，Rail Atlas 使用空间分区，Range Echo 使用窗口统计；本轮复查未见这一组合机制的直接同款，不等同于全球唯一性。成熟产品参考：[Vercel 发布与回滚](https://vercel.com/docs/deployments/promoting-a-deployment)。
- 四道否决题复核：更换第二套不同业务数据通过；README 已列三处产品插槽；真实状态/数据及回调可由宿主注入（React / HTML，无需修改源码）；已标注轨道并比较参考站/历史作品。
- 验收范围：真实 React 和 HTML 演示 1440 / 390 / 320px；键鼠、触屏和移动减少动态效果；实际 260px 独立容器、长中文/英文数据与 CSS 主题覆盖。测试脚本 [dot-trials-review.py](../../tests/dot-trials-review.py)、[dual-track-smoke.py](../../tests/dual-track-smoke.py)。未验证原生 Safari / Firefox、真实后端系统与读屏应用。分数为上述场景的设计复审，不是跨所有环境的绝对质量保证。
- 结论：修改前未达90 分；本轮在旧标准的已测试范围达到 90 分线，仍按用户指示保留隔离试验，不加入正式 catalog。

### 最新评分（AGENTS.md 2d38d48，20 项）

遵循新表顺序，原始分 10/8/5/0，原始分小计÷2。前三组和视觉组使用真实桌面/移动截图、长内容、浅暗色状态及关键帧；非跨平台保证。

| 维度 | 原始分 | 实得 |
|---|---|---:|
| 交互（25） | 10 / 10 / 10 / 10 / 10 | 25 |
| 动效（15） | 10 / 10 / 10 | 15 |
| 布局（15） | 10 / 10 / 8 | 14 |
| 视觉美感（20） | 8 / 8 / 10 / 10 | 18 |
| 设计质感（15） | 10 / 10 / 10 | 15 |
| 创意表现（10） | 10 / 10 | 10 |
| **总分** | | **97/100** |

扣分依据：内容适配：窄侧栏两行截断，完整标题在预览和无障碍名称中；构图：短预览时会有稍大留白；色彩：未激活刻度仍偏淡，设计优先突出当前章节。其他项：权重刻度、稳定命中区、进度游标、HTML value/disabled/空数据和深色独立宿主均实际通过。

结论：在上述真实测试范围内达到评分线；保留试验状态，不加入正式作品目录。


### 视觉回校（用户反馈）

上一轮修复受控、禁用与窄容器后，统一文本起点及整行选中色块把原有自由书脊变成了普通列表；原有视觉辨识度下降，即使功能分数很高也不代表这个设计决定正确。保留历史分数，不抹去反馈。

- 恢复无整行色块的自由刻度：标签紧跟不同长度的权重线，游标沿真实刻度移动，鱼眼高斯波动同时影响线长及垂直间距；预览卡回到右侧居中构图。暗色显式宿主表面仍可覆盖轨道，不让浅底与暗色文字冲突。
- 响应式和真实接口保留；触屏行保有 40px 命中区，按下取实际目标并冻结本次手势的行中心，避免鼠标扫选追逐变动行距。键盘选中、外部 value/disabled、空数据、减少动态效果、长中文与英文及 260px 暗色上下重排实测通过。[回归测试](../../tests/spine-fisheye-review.py) 覆盖 1440 / 390 / 320px React 与 HTML 六组，真实前后扫选及悬停线长变化；浏览器为 Chromium。
- 最新 20 项复核（原始分 / 实得）：交互 10/10/10/10/10=25；动效 10/8/10=14（鼠标悬停时行距有轻微重排）；布局 10/10/8=14（仅用 hidePreview 时长标题仍限两行）；视觉 10/8/10/10=19（未选刻度相对克制）；质感 10/10/10=15；创意 10/10=10。本轮 97/100，仍留在隔离试验，不以分数代替用户视觉判断。四道否决题及上一轮真实接口验证保留。
