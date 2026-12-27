# 回望曲线 Anchor Scrub

轨道：**original** · 分类：data（数据与可视化）· 创作日 2026-12-27

仪表盘指标卡上的回望曲线：沿曲线拖动回到任意一天，游标之后的走势变淡（站在那一天看，「未来」还没发生），大读数随游标滚动、右上角实时给出与最新值的差；松手弹回最新，轻点某一天可钉住对照，再点一次放开。

## 落地场景

- 放进哪：健康 App 的本周步数/睡眠卡、电商后台的本周订单卡、SaaS 运营看板的日活卡——一切「一个大数字 + 一条趋势线」的指标卡。
- 谁用、多频繁：用户每天扫一眼最新值，每周几次想核对「上周三是多少、比今天差多少」。
- 替代什么：静态 sparkline 只能看形状，查具体某天要跳进全屏图表页或依赖 tooltip 库；本件在卡内一拖就完成核对，松手自动回到最新，不留「停在过去忘了切回来」的误读状态。
- 为什么采用：零依赖、数据驱动（`points` 数组）、受控/非受控两用、键盘可达（slider 语义），宿主改 3–5 个 CSS 变量即可换肤。

三个可直接上线的位置：① 健康 App 首页步数卡；② 商家后台订单概览卡；③ 运营看板日活/留存卡。

## 灵感与查重

独立构思，未使用 Motion Radar 抽象卡，未查阅任何原作、演示或源码。两库查重（catalog 37 件 + trials 27 件，2026-12-27 最新 main）：数据类已有 Split Bar（占比条）、Mosaic Dive、Range Echo（空间预估）、Slope Ledger（两期斜线对照）、Orbit Metrics（环绕指标），均无「沿时间曲线拖动回望 + 松手回最新 + 轻点钉住」的机制骨架；与 Wave Trim（媒体波形裁剪）的拖动对象与状态模型不同。候选淘汰记录：撤销倒计时条（与 Quiet Toast 槽位接近）、回到顶部进度环（列表预览中 fixed 定位不可靠、机制偏薄），最终选本件——分类轮换到 data、轨道轮换到 original（前两件为 core）。

配色理由：回望核对是冷静查数的场景，主线用深青（teal）配冷灰蓝底，涨跌用语义绿/红，刻意避开暖奶油底 + 陶土橙的默认倾向。

## 用法

React（与 demo 不同的第二套业务数据：SaaS 日活）：

```tsx
import { AnchorScrub } from "./AnchorScrub"

<AnchorScrub
  title="日活跃用户"
  unit="人"
  points={[
    { label: "周一", value: 8210 },
    { label: "周二", value: 8640 },
    { label: "周三", value: 7980 },
    { label: "周四", value: 9120 },
    { label: "周五", value: 10450 },
    { label: "周六", value: 7310 },
    { label: "今日", value: 9680 },
  ]}
  onScrub={(index, point) => console.log(index, point)}
  onPinChange={pinned => console.log("pinned", pinned)}
/>
```

普通 HTML（运行时与样式由构建产出的 `embed.js` / `embed.css` 提供，无须安装依赖）：

```html
<link rel="stylesheet" href="./embed.css" />
<md-muse-anchor-scrub
  data-props='{"title":"本周订单","unit":"单","points":[{"label":"周一","value":186},{"label":"周二","value":204},{"label":"周三","value":171},{"label":"周四","value":229},{"label":"周五","value":312},{"label":"周六","value":428},{"label":"今日","value":365}]}'
></md-muse-anchor-scrub>
<script defer src="./embed.js"></script>
```

HTML 端监听 `anchor-scrub-change`（detail: `{ index, point }`）与 `anchor-scrub-pin`（detail: `{ pinnedIndex }`）；`data-props` / `setProps(next)` 原位更新，`replay()` 复位。显式传 `"points": []` 显示空状态；不传 `points` 时显示内置示例序列（供调参预览）。

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `points` | `{ label: string; value: number }[]` | 必填 | 序列，旧→新，末点为「最新」 |
| `title` | `string` | — | 指标名 |
| `unit` | `string` | — | 单位（设 `formatValue` 时忽略） |
| `formatValue` | `(v: number) => string` | 千分位取整 + 单位 | 自定义读数格式 |
| `value` / `defaultValue` | `number` | 末点 | 受控 / 非受控初始下标 |
| `onScrub` | `(index, point) => void` | — | 活跃点变化回调 |
| `onPinChange` | `(pinnedIndex: number \| null) => void` | — | 钉住/放开回调 |
| `tone` | `"teal" \| "iris" \| "amber"` | `"teal"` | 强调色（宿主变量优先） |
| `curve` | `"smooth" \| "linear"` | `"smooth"` | 平滑曲线 / 折线 |
| `fill` | `boolean \| "on" \| "off"` | `true` | 面积填充 |
| `height` | `number` | `132` | 绘图区高度 px |
| `label` | `string` | `title` | 无障碍名称 |

交互：拖动回望、松手回最新（或回钉住点）；轻点钉住/放开；键盘 ←/→ 逐日移动并停留、Home/End 跳首末、Enter/空格钉住、Esc 放开回最新。`role="slider"` + `aria-valuetext` 播报「周三，5,940 步，已钉住」。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-scrub-surface` | `#f2f6f6` | 卡面底色 |
| `--md-scrub-fg` | `#16303a` | 主文字 |
| `--md-scrub-muted` | `#6b828c` | 次级文字 |
| `--md-scrub-border` | `#d8e4e6` | 边框/基线 |
| `--md-scrub-accent` | `#0e7c86` | 曲线/游标（tone 可改） |
| `--md-scrub-up` / `--md-scrub-down` | `#178a50` / `#c6453c` | 涨跌语义色 |
| `--md-scrub-radius` | `18px` | 圆角 |

HTML 端把变量写在自定义元素自身的 `style` 上即可，嵌入层会转发给组件根节点。源码：`AnchorScrub.tsx`（组件，入口导入 `anchor-scrub.css`）、`demo.tsx`（演示，两套数据：本周步数 / 本周订单）、`embed.tsx`（自定义元素）。依赖 react / react-dom ≥ 18，无其他运行时依赖。

## Design Review（2026-12-27，最新版 AGENTS.md 全量验收）

实测环境：云端 Chromium + Playwright（模拟指针/触控/减少动态效果，非真机）；仓库根目录 `npm run build`（tsc + build.mjs）与 `npm run preview`。三处实测：① 独立宿主——普通 HTML 双实例（640px 主栏 SaaS 日活 + 260px 侧栏库存周转、深紫换肤变量）+ 空数据 + 单点，事件与钉住互不干扰；② 列表——`/muse/` 卡片内原位拖动回望；③ 详情与 HTML 演示——拖动到周三读数 5,940 步、差值「▼45.3% 较最新」、松手回今日、轻点钉住周五再点放开、键盘 ←/Home/Esc、调参预设逐一切换（深青→鸢尾紫描边色实测变化、折线、填充关/开）、第二套数据（本周订单 365 单）、深色、390px 触屏点按钉住、reduced-motion 即时落点、无横向溢出、无控制台错误。全部断言通过（check-anchor-scrub.mjs 26 项 + check-anchor-host.mjs 9 项）。

两项强制质量要求：① 本体独立可用——组件只含指标卡本体（标题/读数/曲线/标签），示例数据只在 demo 与 embed 示例中，宿主决定布局与数据；② 视觉完整精致——去掉演示外壳后主体（大读数 + 曲线 + 游标）层级清楚，未来段变淡与钉住光环都服务于「站在哪一天看」的表达。

四道否决题：① 内容可替换——步数/订单/日活/库存四套数据实测，结构不变，通过；② 两种宿主——独立 HTML 主栏 + 窄侧栏深色换肤实测，宿主与组件分工明确，通过；③ 只用公开接口——两例均只用 props/变量/事件，未改源码，通过；④ 轨道与查重——original，机制为「拖动回望时未来变淡 + 与最新差值 + 松手回最新/轻点钉住」，两库无同骨架，通过。

量化评分（20 项原始分，顺序同 AGENTS.md 表格）：

- 合理的交互 30：10,10,10,10,8,10 → 29（扣分：pointercancel 回家路径仅代码审查、未自动化实测）
- 动效流畅性与连续性 25：10,10,10,10,10 → 25
- 内容可读性与布局适配 20：10,10,8,10 → 19（扣分：超长标签靠截断策略、未做极端文案实测）
- 可用性与无障碍 15：10,10,10 → 15
- 工程质量与复用性 10：10,10 → 10
- 技术原分 98；创新分 3（回望时未来变淡 + 差值对照 + 松手回最新，明显改善指标卡核对这一常用操作）；综合总分 98 × 0.95 + 3 = **96.1** ≥ 90。

设计自审结论：通过。第一眼能认出是指标卡，拖动入口即曲线本身、无需教学；最值得保留的是松手回最新——它把「查历史」做成临时姿态而非持久状态，消除了停在过去误读的风险。已修复的问题：触屏点按被兼容鼠标事件二次触发导致钉住被立刻放开（pointerdown 阻止默认行为）、显式空数组被示例数据吞掉、宿主在自定义元素上设的 CSS 变量被组件默认值遮蔽（嵌入层转发变量）、触屏点按后残留焦点框。未验证：真机触感、Safari/Firefox。

独立视觉评审（发布前）：初审「修完再过」五条——焦点框压横轴标签、静止态可拖提示弱且说明折行、深色态双下划线、强调色三段拼色块、钉住与拖动区别弱。已逐条修复：焦点改为绘图区内描边、最新点呼吸环 + 说明缩为一行、深/浅改为独立胶囊按钮、强调色改为文字选项（无色块接缝）、钉住实线 + 顶部锚点圆钉。复审确认四处成立、色块接缝为唯一拦路项，改文字选项后接缝消失，按复审意见即为通过；另顺手去掉鼠标操作后的残留焦点框。修复后全套自动化实测复跑通过。
