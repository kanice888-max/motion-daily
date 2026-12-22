# Spine Index · 权重书脊鱼眼目录

按新规则（**熟悉槽位 × 原创机制 × 干净 API**）创作：重做每天最常见的“文档目录 / 章节列表”，不用千篇一律的等高文字链接。

## 原创机制与痛点

- **槽位（日常高频）**：文档目录（TOC）、设置页大纲、视频/播客章节列表、API 参考侧边栏。
- **机制（区别于 6 大参考站）**：
  1. **真实权重编码为书脊长度**：每条刻度的基础宽度由 `weight`（字数、时长或条目数）决定，读标题前先一眼看懂“整份文档的体量结构”；
  2. **高斯鱼眼连续扫选**：指针滑过或手指拖动时，当前刻度及邻近刻度沿高斯曲线向外展开并拉开间距，同时浮出标题和指标；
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
