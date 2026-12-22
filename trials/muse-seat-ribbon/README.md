# Seat Ribbon · 连座丝带选座

- **轨道**：`original` 原创机制款 · 分类 `layout` · Muse 作品（2026-12-22 创作，2026-12-23 按评分审计修复）
- **槽位**：票务选座页的座位图区域——场次信息之下、确认订单栏之上。
- **原创机制一句话**：先定人数、点一处定整组，N 个连座合并成一条可预览的「丝带」，孤座规则在预览阶段就被算法处理并可视化，动效落点即决策单元。

选座先选人数，点任意座位即预览一整条连座丝带：系统自动把 N 个座位连成一条合并的色带、优先避开孤座，确认后锁定并开始支付倒计时。座位图、价格、已售座位、场馆文案全部由宿主通过 Props 传入，组件内无演示数据。

## 落地四问

- **放进哪类真实产品的哪个位置**：电影/演出票务 App（猫眼、淘票票、大麦一类）的选座页，场次信息之下、确认订单栏之上的座位图区域。
- **谁在什么情况下用、频率如何**：结伴购票的用户在购票最后一步用，每次购票必经；2–4 人连座是最常见诉求，热门场次决策时间以秒计。
- **替代/改进现有哪种做法**：替代「逐个点选座位」。逐个点选在手机上座位只有约 20px、容易点错、点到一半被别人抢走一个就要重来，还常留下一个卖不出去的孤座被系统报错拦截。Seat Ribbon 改为先定人数、点一处定整组：落点容错从单个座位放大到整片区域，连座与孤座规则由系统在预览阶段就处理掉，用户只做「选哪一片」的决策。
- **产品经理/开发为什么愿意采用**：减少选座页的报错与放弃（孤座拦截、点错重选是选座流失的常见原因），同时减少孤座库存损耗；实现上只是座位图上的一层预览状态，座位数据、锁座、支付接口都不用改，可渐进上线。

## 三个上线位置

1. **电影票务选座页**：片名/场次/影厅之下，确认订单栏之上（demo 即此场景）。
2. **剧场/演唱会选票页**：舞台朝向、票档分区定价、每单限购人数（见下方第二套数据示例）。
3. **景区/乐园演出预约页**：场次座位预约，免费场次可不传价格（价格与总价自动隐藏）。

## 机制与操作

- **连座丝带**：预览的 N 个座位合并成一条连续色带（相邻座位间的间隙被色带桥接、两端圆角），一眼看出「这是一组」，而不是 N 个独立高亮点。快速在座位间移动时丝带无延迟地从当前帧接续，不排队、不叠加。
- **孤座感知**：算法优先选不留孤座的连座（锚点座位必须被丝带包含优先、避孤座其次）；若落点必然留下一个孤座，该座位以橙色环标出、摘要栏同步警告，把库存规则提前可视化，而不是提交时报错。
- **人数上限**：人数胶囊旁常驻「每单最多 N 人」，选到上限时变为强调色「已达人数上限」。
- **售罄 / 无连座**：全部售出（或宿主传 `soldOut`）时整图禁用、按钮显示「已售罄」；有空座但凑不齐连座时摘要明说「暂无 N 人连座 · 当前最多可连选 M 个」，按钮禁用为「无连座」，减少人数即可恢复。
- 操作：先选人数，悬停/点按/键盘聚焦任意座位预览丝带，再点一次或按「确认选座」锁定，锁定后显示支付倒计时与「修改选座」；倒计时归零自动释放并提示重新确认。方向键在座位间移动焦点（自动跳过已售），Home/End 到行首/行尾，回车确认。移动端首点只预览、再点确认，避免误锁。`prefers-reduced-motion` 时无位移与脉冲，状态色保留。
- 价格按排传入（`rows[].price`），摘要与总价实时同步；已售座位以叉号区分，不只靠颜色。

## 调研与查重

2026-12-22 选题调研（只取原理与业务规则，不复制任何产品界面与代码）：

1. **创意社区**：Codrops 2026 年 Kodza 组件库案例——微交互细节与无障碍自动化检查成为组件库卖点。https://tympanus.net/codrops/discover/kodza/
2. **官方设计系统**：Material 3 Expressive 的 motion physics 与「工具型界面保持克制」的分工。https://m3.material.io/m3/pages/motion-overview/
3. **HCI 研究**：CHI 2026《"Tell Me Why You're Asking"》——反馈要嵌进既有操作流程。https://scholar.nycu.edu.tw/en/publications/tell-me-why-youre-asking-exploring-how-to-increase-engagement-in-/
4. **落地场景深挖**：票务选座的孤座规则与连座要求是真实业务约束。https://ujjwaltiwari2.medium.com/frontend-system-design-how-bookmyshow-district-etc-actually-build-their-seat-selection-experience-686511d0c27e

2026-12-23 修复时定向查重（6 大标杆库 Animate UI、Motion-Primitives、Magic UI、Cult UI、React Bits、Fancy Components 检索未见选座/连座类组件；以下为库外同类）：

- Kokonut UI Seat Map：沿排拖动选座、提示孤座，逐个/拖选模型。https://kokonutui.com/docs/inputs/seat-map
- Bollard UI Seat Gap Check：选后校验分组/孤座并一键移到最近连座，校验器模型。https://bollard-ui.vercel.app/components/seat-gap-check
- EasyUI Ticket Booking：连座悬停预览的票务卡片，含价格分层与确认态。https://easyui.site/components/ticket-booking

结论：选座本身不是新品类；本件的原创点在机制组合——人数先行、点一处由算法整组落位（锚点包含 + 孤座规避）、丝带合并预览、孤座提前警告，与上述逐个点选/事后校验模型不同。独立编写，未复制源码。

## API

第二套业务数据（剧场，与 `demo.tsx` 的影院数据不同）：

```tsx
import {SeatRibbon, type SeatRibbonRow} from "./SeatRibbon"

const THEATRE_ROWS: SeatRibbonRow[] = [
  {label: "1", seats: 16, price: 680, taken: [7, 8], segments: [[1, 4], [5, 12], [13, 16]]},
  {label: "2", seats: 16, price: 680, taken: [5, 12], segments: [[1, 4], [5, 12], [13, 16]]},
  {label: "3", seats: 16, price: 480, taken: [8], segments: [[1, 4], [5, 12], [13, 16]]},
  {label: "4", seats: 16, price: 480, segments: [[1, 4], [5, 12], [13, 16]]},
  {label: "5", seats: 16, price: 280, taken: [6, 7, 10], segments: [[1, 4], [5, 12], [13, 16]]},
]

<SeatRibbon
  title="天鹅湖"
  venue="大剧院 · 歌剧厅"
  showtime="周日 14:00"
  rows={THEATRE_ROWS}
  defaultParty={3}
  maxParty={4}
  screenLabel="舞台"
  seatUnit="号"
  style={{
    "--sr-bg": "#f6f1e7", "--sr-surface": "#e9e0cd", "--sr-text": "#33261a",
    "--sr-muted": "#8a7a63", "--sr-border": "#c9b896", "--sr-accent": "#b23a2e",
    "--sr-on-accent": "#fff7ec", "--sr-preview": "#2e7d6b", "--sr-radius": "14px",
  } as React.CSSProperties}
  onChange={c => console.log(c)}
  // c: {seats: [{row, seat, label, price}], total, party, confirmed, orphans, available, soldOut}
/>
```

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `rows` | `SeatRibbonRow[]` | — | 座位图数据：`{label, seats, price?, taken?, segments?}`；省略时按结构参数生成空图 |
| `rowCount` / `seatsPerRow` | `number` | `8` / `14` | 无 `rows` 时的结构默认（行标 A、B、C…） |
| `aisleAfter` | `number[]` | `[3, 11]` | 过道位置；行内 `segments` 优先 |
| `takenSeats` | `string[]` | — | 已售座位 id（如 `["A5","B10"]`），与 `rows[].taken` 合并 |
| `defaultPrice` | `number` | `0` | 行未传 `price` 时的单价；全为 0 时隐藏价格 |
| `title` / `venue` / `showtime` | `string` | `"选择座位"` / — / — | 标题与场次行；`cinema` 为 `venue` 的旧别名 |
| `defaultParty` / `maxParty` | `number` | `2` / `6` | 初始人数 / 每单上限（上限常驻标注） |
| `soldOut` / `soldOutText` | `boolean` / `string` | `false` | 强制售罄态；无空座时自动进入 |
| `screenLabel` | `string` | `"银幕"` | 图上方朝向标，如 `"舞台"` |
| `currency` / `rowUnit` / `seatUnit` | `string` | `"¥"` / `"排"` / `"座"` | 价格符号与摘要单位 |
| `holdSeconds` | `number` | `600` | 锁定倒计时秒数，`0` 不倒计时；归零自动释放 |
| `style` / `className` | `CSSProperties` / `string` | — | 换肤入口，覆盖 `--sr-*` 变量 |
| `onChange` | `(change) => void` | — | 人数/预览落位/确认/解锁/过期时回调 |

普通 HTML：座位图通过 `rows` JSON 属性或元素属性 `el.rows = [...]` 传入，事件 `seat-ribbon-change`。

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/muse-seat-ribbon/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/muse-seat-ribbon/embed.js"></script>
<md-muse-seat-ribbon title="星际漫游" venue="万达影城（海岸城店）· 3号厅 IMAX"
  showtime="周六 12月26日 19:30" party="2"
  rows='[{"label":"A","seats":14,"price":39,"taken":[5,6,9]}]'></md-muse-seat-ribbon>
<script>
  document.addEventListener("seat-ribbon-change", e => console.log(e.detail))
</script>
```

HTML 端换肤用后代选择器覆盖变量：`md-muse-seat-ribbon .sr { --sr-bg: #f6f1e7; }`。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--sr-bg` | `#101322` | 面板背景 |
| `--sr-surface` | `#232946` | 座位表面 |
| `--sr-text` | `#eef0ff` | 主文字 |
| `--sr-muted` | `#9aa3c7` | 次级文字、图例 |
| `--sr-border` | `#454e80` | 座位/胶囊边框（已售、分隔线由其派生） |
| `--sr-accent` | `#ffb340` | 锁定丝带、总价、确认按钮、人数选中 |
| `--sr-on-accent` | `#23160a` | accent 之上的文字 |
| `--sr-preview` | `#2bc4a6` | 预览丝带 |
| `--sr-on-preview` | `#0c0f1d` | 预览丝带上的座号 |
| `--sr-warning` | `#ff9f43` | 孤座提醒环 |
| `--sr-focus` | `#7dd8ff` | 焦点环、银幕弧 |
| `--sr-radius` | `20px` | 面板圆角（座位圆角按比例派生） |
| `--sr-gap` | `5px` | 座位间距（丝带桥接宽度随之） |
| `--sr-shadow` | 深色投影 | 面板投影 |

## 四道否决题

- **换数据**：通过。demo 用影院数据（8 排 × 14 座、¥39/49/45），README 用剧场数据（5 排 × 16 号、票档 ¥680/480/280、限购 4 人、浅色主题），交互与结构不变，已实测渲染。
- **三插槽**：通过。电影选座页、剧场/演唱会选票页、景区演出预约页。
- **零改码接入**：通过。座位图/价格/已售/场馆/上限/售罄/倒计时全靠 Props 与 `onChange`，组件内无演示数据；HTML 端靠属性与 `el.rows`。
- **轨道校验**：`original`。连座丝带机制参与操作逻辑（落点即整组决策、孤座提前可视化），与 6 大标杆库及仓库历史无同质撞脸；库外同类为逐个点选/事后校验模型，见查重。

## 评分记录（AGENTS.md 综合评分）

改前（2026-12-23 审计）：交互 36 / 动效 26 / 布局 25 = **87**。扣分：人数上限与售罄无状态表达（边界 -2）、快速切换动画叠加（连续 -2）、图例五项（主次 -1）、座位图/价格硬编码且 CSS 变量仅 `--sr-gap`（适配 -3）。

改后复评（2026-12-23，本次修复后实测）：

| 操作入口 | 操作结果 | 边界处理 | 中断恢复 | 动作目的 | 连续响应 | 收尾稳定 | 信息主次 | 对齐间距 | 容器适配 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 9 | 10 | 9 | 9 | 9 | 9 | 9 | 9 | 9 | 9 |

交互 37 / 动效 27 / 布局 27 = **91**，四道否决全过，达到发布线。

逐项扣分：入口 -1（先选人数、再点确认需一次学习）；边界 -1（不支持分开选座与无障碍座位类型）；中断 -1（支付失败等宿主状态不在组件内）；动作目的 -1（银幕弧是场景提示而非操作信息）；连续 -1（丝带桥接瞬时出现、无过渡）；收尾 -1（锁定倒计时每秒跳动摘要文案）；主次 -1（摘要两行加图例仍占纵向空间）；对齐 -1（长行标会挤压座位区）；适配 -1（超宽座位图在手机上座位过小，无横滚/缩放）。操作结果 10：显示、状态与回调一致，实测核对。

验证（2026-12-23，隔离副本）：`npx tsc --noEmit` 通过（含对本目录的显式类型检查）；`node build.mjs` 通过；Chromium 实时驱动（CDP）脚本化操作：初始 F7·F8 ¥98、4 人连座 ¥196、6 人上限标注、快速扫过 30 个座位后预览恰为 6 座且无 transition-delay、确认锁定 10:00 倒计时与回调 payload 一致、售罄态整图禁用、无连座态明示最多可连选 2 个且减人数恢复、剧场第二套数据 + 浅色变量渲染、锁定 2 秒过期自动释放并提示；桌面/390 手机截图无溢出；reduced-motion 下 transition 为 0、无位移。未验证：真实触屏设备手感。

## 设计复盘

- 初版算法以「避孤座」为最高优先级，键盘聚焦 E 排时丝带却跳到 F 排——焦点座位不在预览里，违背「点哪选哪」的直觉。改为锚点座位必须被丝带包含优先、避孤座其次；必然留孤座时改为提醒而非偷偷换行，规则透明。
- 孤座判定初版把行内既存的孤座也算到本次选择头上，改为只计本次选择实际 stranded 的相邻单座。
- 移动端首点若落在初始预览座上会直接锁定，改为首点只预览、再点确认；桌面悬停已预览，点击即确认。
- 2026-12-23 审计修复：座位图/价格/已售/场馆全部 Props 化（示例数据移入 `demo.tsx`）；补齐 scoped CSS 变量与 `style` 入口，颜色改为变量 + `color-mix` 派生，视觉保持原样但更克制（去渐变面板、去座位放大过冲）；图例五项精简为三项（可选/已售/已选连座，孤座改由摘要说明）；人数上限常驻标注，售罄与无连座有明确状态与禁用按钮；去掉逐座 transition-delay 错峰，快速换座从当前帧接续；锁定倒计时归零自动释放。机制与落点算法不变。

> 2026-12-22 按作者决定恢复至 design.md 对齐前版本；本次修复不做 design.md 对齐。


## 评分复核（2026-12-23，新版 20 项量表）

仓库评分规则在修复期间更新（2d38d48）：20 项原始分仅 10/8/5/0 四档，六维度实得分 = 原始分之和 ÷ 2。本节取代上文旧十项评分。改前（旧量表）87 分；改后实测（桌面 1440 + 手机 390、React 页与 demo.html、核心交互、reduced-motion、无溢出无控制台错误）：交互 8/10/10/10/8=23，动效 8/10/10=14，布局 10/10/8=14，美感 10/10/8/10=19，质感 8/8/8=12，创意 10/10=10，总分 **92**。四道否决题结论见上文（均通过）。剩余扣分：先选人数需一次学习；丝带桥接瞬时出现；超宽座位图手机无横滚；银幕弧为非操作信息。
