# Tether Triage · 牵引分诊

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

- **轨道**：`original` 原创机制款 · 分类 `physics` · Muse 正式作品（2026-12-22）
- **槽位**：收件箱式队列的逐项分诊——一次只面对一张卡，四个方向对应四种处置，拉多远、甩多快决定处置力度。

把一张卡往四个方向拉：方向决定动作，距离与松手速度共同决定力度（1–3 级）。卡片被两条弹性牵引带拴在舞台两侧，拉动时尾随侧绷紧变粗、领先侧松弛下垂，松手前读数区实时写明将要执行的结果——向右轻拉是「稍后 1 小时」，拉得更远变成「明天再看」。没拉过决定线就松手，卡片带着松手速度弹回原位，不执行；短促甩动可越过距离门槛直接提交。

[React 预览](https://kanice888-max.github.io/motion-daily/muse-tether-triage/) · [独立 HTML 页面](https://kanice888-max.github.io/motion-daily/muse-tether-triage/demo.html)

## 轨道判定（original）

四向分诊本身有先例（滑动操作、卡片堆叠），但本件的机制不是「滑走即执行」：**方向、距离、松手速度三个输入量同时参与决定结果**，牵引带张力与预览文案在松手前把「将要发生什么、力度多大」说清楚，动效即操作逻辑。主流组件库（Animate UI、Motion-Primitives、Magic UI、Cult UI、React Bits、Fancy Components）的现成原语里没有「四向 + 力度分级 + 张力预览」的分诊控件，仓库历史中也无同质件，故标 `original`，而非把成熟模式做精致的 `core`。

## 三个上线位置

1. **任务/收件箱 App 的分诊模式**：逐项归档、稍后、置顶、降级，力度映射延后时长与优先级。
2. **客服工单队列**：坐席逐单分诊——关闭、转派稍后、升级置顶、降为低优先级（见下方示例数据）。
3. **内容审核队列**：逐条通过归档、待复核稍后、加急置顶、降权处理，甩动快速过审。

谁用、多久一次：每天要清队列的人，一次清一串；替代的是「点开详情 → 找菜单 → 选动作 → 选力度」的四步操作，PM/开发采用的理由是单手势完成处置+力度、松手前可预览可反悔、按钮与键盘兜底齐全。

## 操作

- 拖动卡片：← 归档、→ 稍后、↑ 置顶、↓ 降级。边缘只有方向箭头标记，动作名称只出现在下方按钮上，不重复标注。拉得越远力度越大（1–3 级），快速甩出同样生效。
- 键盘：Tab 聚焦卡片后按方向键执行 1 级力度，Shift + 方向键为 3 级。
- 卡片下方有同等功能的命名按钮，以及「撤销」恢复上一项决定。
- 空队列显示「队列为空」；传了 `onReset` 时出现「重新加载队列」按钮，宿主可在回调里回填 `items`。队列处理完显示「队列清空」与决定数，可「再来一轮」。
- `prefers-reduced-motion` 时取消弹簧与飞出动画，决定即时生效。

## React + TypeScript

将同目录的 `TetherTriage.tsx` 和 `tether-triage.css` 复制到项目。需要 React、React DOM 和支持 CSS 导入的 TSX 构建工具。

第二套业务数据（客服工单，与 `demo.tsx` 的个人任务队列不同）：

```tsx
import { TetherTriage, type TetherItem } from "./TetherTriage"

const TICKETS: TetherItem[] = [
  { id: "t-1042", title: "用户反馈支付后订单未更新", meta: "支付渠道 · 已等待 26 分钟", tag: "高优先级" },
  { id: "t-1043", title: "申请修改收货地址", meta: "订单 #8821 · 尚未出库", tag: "售后" },
  { id: "t-1044", title: "咨询会员续费优惠", meta: "在线客服转入 · 无附件", tag: "咨询" },
]

export function TicketQueue() {
  return (
    <TetherTriage
      items={TICKETS}
      label="客服工单分诊"
      onDecision={d => console.log(d.item.id, d.action, d.magnitude, d.label)}
      onComplete={all => console.log("本轮完成", all.length)}
      onUndo={d => console.log("撤销", d.item.id)}
    />
  )
}
```

| 属性 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `TetherItem[]` | 必填 | 待分诊队列 `{id, title, meta, tag}`；传 `[]` 显示空队列状态。组件内无演示数据 |
| `label` | `string` | `"任务分诊"` | 区域无障碍名称 |
| `style` | `CSSProperties` | — | 换肤入口，覆盖下方 `--mdt-*` 变量 |
| `onDecision` | `(decision) => void` | — | 每次决定后回调：`item / action / magnitude(1–3) / velocity(px/ms，键盘与按钮为 0) / label` |
| `onComplete` | `(decisions) => void` | — | 最后一项决定后回调，带本轮全部决定 |
| `onUndo` | `(decision) => void` | — | 撤销时回调被撤销的决定，宿主据此回滚 |
| `onReset` | `() => void` | — | 点「再来一轮 / 重新加载队列」时回调，宿主可回填 `items` |

## CSS 变量

通过 `style` prop 或对 `.md-tether` 的 CSS 覆盖；全部带默认值且在样式中实际使用。

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--mdt-bg` | `#101923` | 组件背景、边缘标记底色 |
| `--mdt-surface` | `#182635` | 舞台表面、按钮悬停底色 |
| `--mdt-card` | `#fffaf0` | 卡片表面 |
| `--mdt-text` | `#f7f1e3` | 主文字 |
| `--mdt-muted` | `rgba(247,241,227,.62)` | 次级文字（计数、空状态） |
| `--mdt-card-text` | `#17202b` | 卡片标题文字 |
| `--mdt-card-muted` | `#64748b` | 卡片次级文字、握把 |
| `--mdt-border` | `rgba(247,241,227,.16)` | 舞台/按钮边框、力度条轨道 |
| `--mdt-accent` | `#ff6b4a` | 主色：牵引带、焦点环、力度条（拖动预览时按方向临时变色，宿主内联覆盖时以宿主色为准） |
| `--mdt-tag-bg` / `--mdt-tag-text` | `#ffe3d6` / `#9a3412` | 标签底色与文字 |
| `--mdt-radius` | `24px` | 外框圆角（舞台/卡片按此推导） |

浅色宿主示例：`style={{ "--mdt-bg": "#f4f1ea", "--mdt-surface": "#e9e4d8", "--mdt-text": "#22302a", "--mdt-muted": "#6b7a72", "--mdt-border": "rgba(34,48,42,.16)" } as CSSProperties}`。

## 普通网页

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/muse-tether-triage/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/muse-tether-triage/embed.js"></script>
<md-muse-tether-triage label="任务分诊"></md-muse-tether-triage>
<script>
  const el = document.querySelector("md-muse-tether-triage")
  el.addEventListener("tether-decision", e => console.log(e.detail))
  el.addEventListener("tether-complete", e => console.log(e.detail))
  el.addEventListener("tether-undo", e => console.log(e.detail))
</script>
```

不传数据时 embed 显示其自带的演示队列（数据在 `embed.tsx`，不在组件内）；宿主可用 `items` 属性传 JSON 数组覆盖：`items='[{"id":"a","title":"示例","meta":"","tag":""}]'`。JS 已包含 React 运行时，整个页面引入一次即可。

## 查重与来源（只取原则，不复制成品）

- Apple WWDC18《Designing Fluid Interfaces》：手势反馈连续跟随手指，动画可打断、继承松手速度。回弹与飞出都从松手速度继续，拖动中途改向不跳变。https://developer.apple.com/videos/play/wwdc2018/803/
- Material Design 3 motion physics（2025）：弹簧由刚度、阻尼与初速度定义，天然处理打断与重定向；回位弹簧按此模型实现。https://m3.material.io/m3/pages/motion-overview/
- 与常规左右滑动操作的区别：滑动列表项通常只有左右两个动作且无力度分级；本件四向 + 距离/速度定力度 + 张力预览，是独立编写的机制，未复制任何库的源码或视觉素材。

## 四道否决题

- **换数据**：通过。`demo.tsx` 用个人任务队列，本 README 用客服工单队列，组件无内置数据，结构与逻辑不变。
- **三插槽**：通过。任务分诊、客服工单、内容审核，见上。
- **零改码接入**：通过。只靠 `items` + `onDecision/onComplete/onUndo/onReset` + `style` 变量接入真实状态，无需改源码。
- **轨道校验**：通过。`original`，理由见「轨道判定」。

## 设计复盘与评分记录

2026-12-22 初版复盘：单根中心牵引线被卡片遮住，改为双弹性带锚定舞台两侧与卡片边缘；提交后飞出动画永不结束的问题改为沿方向加速飞出并加安全上限。

2026-12-23 按评分审计（82 分）修复：演示数据移出组件（`items` 必填，空队列有明确状态与 `onReset` 回填路径，补 `onComplete/onUndo`）；删常驻说明句，边缘标签改为纯方向箭头、动作名只留按钮一处；卡片宽度收至 `min(300px, 68%)`、边缘标记实底且层级在卡片之上，390px 下静止卡片与标记间距约 24px 不遮挡；补齐 12 个 scoped CSS 变量与 `style` 注入；长标题/长 meta 截断为 3/2 行不溢出舞台。

评分（AGENTS.md 十项，每项 10 分；改前为 2026-12-23 审计分，改后为本次修复复评）：

| 检查项 | 改前 | 改后 | 扣分原因（改后） |
| --- | ---: | ---: | --- |
| 操作入口 | 8 | 9 | 四向手势仍需一次学习，靠箭头标记+命名按钮+键盘兜底 |
| 操作结果 | 9 | 9 | 动作语义文案（稍后/置顶等）为组件内置，宿主不可改名 |
| 边界处理 | 7 | 9 | 宿主中途换一整批非空 `items` 时不自动重置进度，需走 `onReset`/重挂载 |
| 中断恢复 | 9 | 9 | 飞出动画期间不可打断（约数百毫秒，按钮同步禁用） |
| 动作目的 | 9 | 9 | 握把三道杠为纯 affordance 提示，无状态含义 |
| 连续响应 | 8 | 9 | 快速连点按钮受飞出动画节流，节奏上限即动画时长 |
| 收尾稳定 | 9 | 9 | 读数区保留空白高度防跳动，静止时有一块空带 |
| 信息主次 | 8 | 9 | 计数、卡片、按钮三层仍并存，靠字号与位置分主次 |
| 对齐与间距 | 8 | 9 | 拖到边缘时标记压在卡片角上（有意为之，保可读） |
| 内容与容器适配 | 7 | 9 | 极长标题靠行数截断，完整标题需宿主在别处呈现 |

小计：交互 35→36、动效 26→27、布局 23→27，**总分 82→90**，四道否决全过。

验证范围（诚实标注）：本次在隔离副本完成 `tsc --noEmit`（两件文件与项目级均通过）、React 服务端渲染断言（无常驻句、空队列状态、按钮命名齐全）与 390px 几何计算；**未做浏览器实测**，按 AGENTS.md 发布条件，正式发布前仍需桌面+手机浏览器复测确认 90 分。2026-12-22 的 Chromium 16/16 记录为初版结果，不冒充本次复测。


## 评分复核（2026-12-23，新版 20 项量表）

仓库评分规则在修复期间更新（2d38d48）：20 项原始分仅 10/8/5/0 四档，六维度实得分 = 原始分之和 ÷ 2。本节取代上文旧十项评分。改前（旧量表）82 分；改后实测（桌面 1440 + 手机 390、React 页与 demo.html、核心交互、reduced-motion、无溢出无控制台错误）：交互 8/10/10/10/8=23，动效 10/8/10=14，布局 8/8/8=12，美感 8/10/8/8=17，质感 8/8/10=13，创意 10/8=9，总分 **88**。四道否决题结论见上文（均通过）。剩余扣分：手势语义需按钮兜底；舞台纵向留白偏多；动作名不可改名、价值受队列类型限制。未达 90，存量正式件待下一轮视觉收敛。

## 评分复核（2026-12-23 第二轮，新版 20 项量表）

针对 88 分扣分项修复：舞台高度 300→252px（390px 下 318→264px）、卡片加宽至 min(320px, 72%) 并加强投影层次，纵向留白收敛；四方向标记首次 2.6 秒展开动作名（一次性提示，之后只留箭头，拖动预览时对应标记再展开名字），手势语义不再只靠按钮兜底；新增 `actions` Props 可改四方向名称与三档结果文案（如工单队列改名），零改码接入其他队列；撤销按钮与动作按钮分开靠右。实测（桌面 1440 + 手机 390 改前改后截图、拖动预览/弹回、键盘提交、撤销、换肤变量、demo.html、reduced-motion、无溢出无控制台错误，11/11）：交互 10/10/10/10/8=24，动效 10/8/10=14，布局 10/8/8=13，美感 10/10/8/8=18，质感 8/8/10=13，创意 10/8=9，总分 **91**（88→91），四道否决题均通过，达到发布线。剩余扣分：中断恢复与对齐/适配/造型/细节/材质为轻微瑕疵档；真实触屏手感未验证，不计分。
