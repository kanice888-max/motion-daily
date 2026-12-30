# 面包屑折叠 Breadcrumb Fold

轨道：core · 分类：layout · 创作日：2026-12-30 · collection：muse

长路径面包屑折叠中段：根目录与最近的上级始终可见，被折叠的层级收进一个带计数的虚线省略号按钮，点开后中段原位展开（窄容器自动换行），再点或按 Esc 收起。点击任意上级即返回该层。

## 落地场景

- 网盘/文件管理器顶部路径栏：层级深时不再横向溢出或把当前文件夹挤没。
- 文档站/帮助中心：章节路径长时保留根与父级，中间章节一键展开。
- 电商类目页：类目链过长时折叠中段，当前类目始终完整显示。
替代做法：整条横向滚动（当前项被推出视野）、只显示「… / 当前」（丢失父级上下文）、换行铺满两行（常驻占高）。产品愿意采用的原因：零学习成本的成熟模式，只在超长时才折叠，折叠计数让用户知道藏了几级。

## 候选与筛选

1. 面包屑折叠（layout/core）——高频槽位、库内无同类、机制一眼可懂。选中。
2. 章节锚点轨（scroll/core）——与 Dot 书脊索引骨架接近，撞脸风险高，淘汰。
3. 批量选择托盘（cards/original）——机制重、与近期选择类作品（落定选择）相邻，留待以后。

灵感来源：独立构思，未使用 Motion Radar 抽象卡。Radar 读取未执行：本地仓库副本触发执行风险检查，本轮未在仓库内运行任何命令（含 `node scripts/radar.mjs --author muse`），按读取异常处理继续独立创作并如实记录。查重范围：catalog.json 全表（补发时核对最新 main 776ba7a，含 Dot 当日 Common Window）无面包屑/路径折叠同类；与步骤进度轨（流程步骤）、弹性页签（同级切换）、Common Window（可用时段选择）骨架不同。

配色理由：面包屑是寻路控件，冷灰蓝传达「系统路径」的冷静与可信，当前项用同色系浅底标定位置，不抢内容本身。

## React 接入（第二套业务数据：文档站）

```tsx
import { BreadcrumbFold } from "./BreadcrumbFold"

<BreadcrumbFold
  items={[
    { id: "docs", label: "文档中心" },
    { id: "manual", label: "产品手册" },
    { id: "mobile", label: "移动端" },
    { id: "offline", label: "离线模式" },
    { id: "sync", label: "同步冲突处理" },
  ]}
  maxVisible={4}
  onNavigate={(item) => router.push(`/docs/${item.id}`)}
/>
```

demo.tsx 使用网盘路径与电商类目两套数据，与此处文档站示例不同。

## HTML 接入

```html
<md-muse-breadcrumb-fold
  data-props='{"items":[{"id":"docs","label":"文档中心"},{"id":"sync","label":"同步冲突处理"}]}'
></md-muse-breadcrumb-fold>
<script>
  el.addEventListener("breadcrumb-navigate", e => console.log(e.detail.item, e.detail.index))
  el.addEventListener("breadcrumb-expand", e => console.log(e.detail.expanded))
</script>
```

## Props

| 参数 | 类型 | 默认 | 说明 |
|---|---|---|---|
| items | BreadcrumbItem[] | 必填 | 根到当前项的完整路径，末项为当前页 |
| maxVisible | number | 4 | 折叠后可见槽位（含根、省略号、当前项），最小 3 |
| expanded / defaultExpanded | boolean | — / false | 受控/非受控展开状态 |
| onExpandChange | (expanded) => void | — | 展开状态变化回调 |
| onNavigate | (item, index) => void | — | 点击上级回调；未提供且 item.href 存在时渲染链接 |
| scheme | "slate" \| "forest" \| "plum" | "slate" | 配色方案 |
| separator | "chevron" \| "slash" | "chevron" | 分隔符 |
| label | string | "面包屑导航" | nav 无障碍名称 |

## CSS 变量（scoped，带默认值）

| 变量 | 默认（slate） | 用途 |
|---|---|---|
| --md-crumb-surface | #eef1f6 | 条底色 |
| --md-crumb-text | #26303f | 当前项文字 |
| --md-crumb-muted | #6b7686 | 上级文字/分隔符 |
| --md-crumb-accent | #3d6db5 | 悬停/焦点/当前项底 |
| --md-crumb-border | #d7dee9 | 边框 |
| --md-crumb-radius | 999px | 圆角 |

覆盖 3–5 个变量即可适配深色/品牌主题（demo 深色开关即如此）。

依赖：react / react-dom ≥ 18，无其他运行时依赖。源码：BreadcrumbFold.tsx、breadcrumb-fold.css、demo.tsx、embed.tsx、Example.tsx（完整接入示例，playground reactExample）。

## Design Review

实测环境：先仓库外隔离 harness（esbuild 打包同一组件源码 + Playwright Chromium，桌面 900px 与 390px 窄屏），补发时经用户确认在仓库内复验：`npm run check` 6/6 全过（构建、unit、smoke），本地 dist 抽查详情页（桌面展开/调参配色即时生效）、390px 无横向溢出、Muse 列表预览原位展开、demo.html 渲染，Playwright 13/13 通过且无页面错误；补齐 Example.tsx（reactExample）与调参字段 unit。隔离自动化断言 18/18 通过：折叠计数、展开/收起、Esc、点击上级截断、短路径无省略号、调参 maxVisible/scheme/separator 即时生效、第二套数据、深色、自定义元素 navigate/expand 事件、390px 无横向溢出、prefers-reduced-motion 无过渡、控制台无错误。演示数据全部虚构，已 grep 真实姓名与个人细节零命中（见队列记录）。

四道否决题：①换数据——网盘/电商/文档三套数据结构成立，通过；②三插槽——文件管理器路径栏、文档站章节路径、电商类目链，通过；③零改码——仅 Props/事件接入，通过；④轨道校验——core，独立编写，库内无同类，通过。

量化评分（20 项原始分，规则版本：仓库 main 734c72d 的 AGENTS.md 综合评分）：
- 合理的交互：10/10/10/8/10/10 = 29（空 items 仅渲染空导航，扣一项轻微）
- 动效流畅性与连续性：10/10/10/8/10 = 24（展开换行时纵向跳变，扣一项轻微）
- 内容可读性与布局适配：10/8/10/10 = 19（同上换行影响）
- 可用性与无障碍：10/10/10 = 15
- 工程质量与复用性：10/10 = 10（补发时仓库构建与三处抽查已验证；隔离阶段曾因构建未验证记 8/10、综合 93.2，保留旧分记录）
技术原分 97，创新分 2（折叠计数 + 两端常驻的针对性细节），综合总分 97×0.95+2 = 94.15。

独立设计评审（自审）：视觉美感可接受（冷灰蓝胶囊条干净克制）；设计质感可接受；创意表现可接受（core 成熟模式的细节打磨）；动效美感可接受（中段宽度连续折展，展开换行略跳）。本体独立可用：是。视觉完整精致：是。

视觉效果评审子智能体：初审「修完再过」5 条（调参截断、行首孤儿分隔符、展开态省略号可供性、demo 过空、390px 按钮孤行）已全部修改并复测 18/18；复审「通过」，无剩余阻断问题。
