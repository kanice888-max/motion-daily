# Settle Button

**轨道：`core`（实用基础款）· 分类：`feedback`（状态与反馈）· 创作日：2026-12-23**

异步提交按钮：就绪点、进度弧、对勾与感叹号是同一枚圆环字形，四态文案只在前后两态之间滚动，按钮宽度预留最宽文案。点击、等待、成功、失败重试都在按钮原地完成，用户不用去屏幕别处找 toast 确认结果。

## 落地四问

1. **放进哪里**：任何「点下去要等服务器回话」的主按钮——发布/部署确认、结算支付、保存设置、提交审核、上传确认。
2. **谁用、频率**：所有终端用户；单次频率不高，但每一次都是关键动作（付钱、发布、提交），等待中的不确定感最强。
3. **替代什么**：替代「按钮变灰 + 转圈，完了再弹 toast」的拼凑做法。结果回到触发点本身：成功是原地对勾，失败是原地感叹号 +「点击重试」，重试不用重新找入口；宽度预留最宽文案，状态切换不挤压旁边布局；loading/success 拦截重复点击但保持可聚焦，键盘用户不丢位置。
4. **为什么采用**：API 就是宿主已有的状态机（`status` + `progress` + `onAction`），或把返回 Promise 的函数交给它自动走完四态；不引入新依赖，不伪造成功——状态只来自宿主或真实 Promise 结果。

**三个真实上线位置**：① SaaS 控制台的「发布到生产」确认面板；② 电商结算页的「确认支付」主按钮；③ 内容平台编辑器的「提交审核 / 保存草稿」按钮。

## 候选与筛选（2026-12-23）

当日 Muse 已有 original 4 件、core 1 件，且 feedback 分类为空，故先定 core · feedback 槽位，再比较三个候选：

- **Settle Button（core · feedback，选定）**：高频关键动作，Muse 正式库尚无同类；Quiet Toast（试验）是通知栈、Trace Receipt（Dot）是步骤回执，都不占提交按钮槽位。
- Tabs（core · layout，淘汰）：同样高频，但 Muse 昨日已有 layout 件 Seat Ribbon，且标签页需要连带面板内容 API，一件之内做不透。
- Accordion（core · cards，淘汰）：FAQ/设置折叠使用频率低于提交按钮，高度动画也更接近各标杆库的现成形态，辨识度弱。

## 定向调研与查重

- [Animate UI · Copy Button](https://animate-ui.com/docs/primitives/animate-ui/copy-button)：图标与对勾同位替换、按压缩放 0.97——校准了「同一位置换字形」与按压手感；它只处理复制成功一态，本件是完整四态状态机。
- [Magic UI · Interactive Hover Button](https://magicui.design/docs/components/interactive-hover-button) 与 [Cult UI · Border Beam Button](https://www.cult-ui.com/docs/components/border-beam-button)：按钮动效多为 hover 装饰/发光边框，属营销 CTA；本件刻意不做发光与彩虹，动效只报告状态。
- [Motion-Primitives · Border Trail](https://www.motion-primitives.com/docs/border-trail)：用沿边运动信号表示 loading；本件把进度收进字形圆环，避免整圈边框抢注意力，且支持确定进度（0–1）而不只是氛围动画。
- [React Bits · Micro Interactions](https://reactbits.dev/c/micro)：Fold Send、Slide Commit 等是强剧情发送按钮；本件是克制的通用提交控件，不绑定纸飞机/滑动隐喻。
- [Fancy Components](https://www.fancycomponents.dev/llms.txt)：以文字与物理玩具为主，无异步提交状态机，可放心避开撞脸。
- [Button animation examples](https://prefr.dev/guides/button-animation-examples)：「进度、成功、撤销回到同一颗按钮」「文案随状态变、宽度保持稳定」两条原则直接支撑本件的宽度预留与原地重试设计。

以上只取原理与 API 校准，代码独立编写，未复制成品、素材或源码。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `labels` | `{ idle, loading?, success?, error? }` | — | 四态文案，只有 `idle` 必填，其余缺省回退 `idle` |
| `status` | `"idle" \| "loading" \| "success" \| "error"` | — | 受控状态；不传则组件自管（见下） |
| `defaultStatus` | 同上 | `"idle"` | 非受控初始状态 |
| `progress` | `number \| null` | — | loading 时的确定进度 0–1（自动钳制）；不传为不确定弧 |
| `size` | `"sm" \| "md" \| "lg"` | `"md"` | 高度 36 / 44 / 52px |
| `fullWidth` | `boolean` | `false` | 占满容器宽度 |
| `disabled` | `boolean` | `false` | 原生禁用 |
| `type` | `"button" \| "submit"` | `"button"` | 表单内可用 `submit` |
| `resetDelay` | `number` | `2600` | 非受控 success/error 后回到 idle 的毫秒数；`0` 保持终态 |
| `ariaLabel` | `string` | 当前文案 | 覆盖无障碍名称 |
| `onAction` | `(e) => void \| Promise<unknown>` | — | idle/error 点击时触发；loading/success 点击被拦截 |
| `onStatusChange` | `(status) => void` | — | 非受控状态变化通知 |
| `style` / `className` | — | — | 宿主换肤与附加类名 |

非受控模式：`onAction` 返回 Promise 时，组件按真实结果走 loading → success/error 并在 `resetDelay` 后回 idle；返回 void 则保持 idle，不伪造结果。受控模式下状态完全由宿主驱动，组件只拦截重复点击。

无障碍：loading 时 `aria-busy`，状态变化经 `aria-live` 播报；loading/success 用 `aria-disabled` 拦截但保持可聚焦；`prefers-reduced-motion` 下取消滚动、抖动与旋转，状态仍以文案和字形区分。

### scoped CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-sb-surface` | `#21252f` | 按钮底色 |
| `--md-sb-fg` | `#f7f6f1` | 文字与字形色 |
| `--md-sb-border` | `rgba(130,145,180,0.45)` | 边框（浅/深底都可见） |
| `--md-sb-accent` | `#7ea2ff` | 就绪点、进度弧、焦点环 |
| `--md-sb-success` | `#177a4c` | 成功底色 |
| `--md-sb-error` | `#b3372f` | 失败底色 |
| `--md-sb-radius` | `12px` | 圆角 |

覆盖 3–5 个变量即可适配浅色、深色与品牌主题（演示页「品牌换肤」即覆盖 surface/fg/border/accent/radius 五个变量）。

## React 接入（第二套业务数据：内容平台提交审核）

演示页用的是发布与结算两套数据；下面是另一套，验证换行业不改组件：

```tsx
import { SettleButton } from "./SettleButton"

export function SubmitForReview({ articleId }: { articleId: string }) {
  return (
    <SettleButton
      labels={{
        idle: "提交审核",
        loading: "提交中…",
        success: "已提交，等待审核",
        error: "提交失败，点击重试",
      }}
      size="lg"
      fullWidth
      onAction={() =>
        fetch(`/api/articles/${articleId}/review`, { method: "POST" }).then((r) => {
          if (!r.ok) throw new Error("submit failed")
        })
      }
      onStatusChange={(s) => console.log("review submit:", s)}
    />
  )
}
```

## HTML 接入

```html
<link rel="stylesheet" href="./embed.css" />
<script defer src="./embed.js"></script>
<md-muse-settle-button
  label="保存设置"
  loading-label="保存中…"
  success-label="已保存"
  error-label="保存失败，点击重试"
></md-muse-settle-button>
```

属性：`label` / `loading-label` / `success-label` / `error-label` / `status` / `progress` / `size` / `disabled` / `full-width` / `manual`；`status` 与 `progress` 也有同名 JS 属性。事件：`settle-action`（点击触发）、`settle-status-change`（`detail.status`）。不设 `status` 时元素自管状态，独立预览会在短暂等待后走完成功周期；真实宿主应监听 `settle-action` 后自行设置 `status`，并加 `manual` 关闭预览行为。

## 四道否决题

1. **换数据**：通过。发布（SaaS）、结算（电商）、提交审核（内容平台）三套文案与状态流均成立，演示页可现场切换前两套。
2. **三插槽**：通过。发布确认面板、结算主按钮、编辑器提交按钮（见上）。
3. **零改码接入**：通过。只看 Props 即可接真实请求：受控 `status/progress` 或 Promise 版 `onAction`，HTML 端属性 + CustomEvent 对等。
4. **轨道校验**：通过。`core` 独立编写；成熟模式（状态机按钮）做到四态完整、防重复、保焦点、确定进度、换肤与双端事件的生产级完成度。

## Design Review（2026-12-23，AGENTS.md 最新量表）

实测环境：本地构建后 React 展示页与 `demo.html`，桌面 1280×900、移动 360×740（触屏 tap）、键盘 Enter、品牌变量换肤、站点明暗切换、`prefers-reduced-motion`；Playwright 自动化 19/19 通过，含宽度四态恒定（197.81px）、重复点击拦截、失败原地重试、第二套数据、嵌入事件与长文案钳制，无控制台错误。截图逐张目检。

复盘改进：① 首版文案按固定顺序滚动，loading→error 会闪过「已发布」，改为只在前后两态间滚动并加断言锁定；② 文案在预留宽度内左对齐导致字形与文字间距过大，改为居中；③ 深色画廊中默认按钮边缘消失，加深边框对比并把画廊嵌入改 `lg`；④ 演示面板在暗黑模式不可读，演示上下文改用站点主题变量（组件本身仍只用 scoped 变量）。

量化评分（20 项，原始分 10/8/5/0，各维度原始分之和 ÷ 2）：

| 维度 | 逐项原始分 | 实得 |
| --- | --- | --- |
| 合理的交互 · 30 | 10 / 10 / 10 / 8 / 10 / 10 | 29 |
| 动效流畅性与连续性 · 25 | 10 / 8 / 10 / 10 / 10 | 24 |
| 排版合理性与布局适配 · 20 | 10 / 8 / 10 / 10 | 19 |
| 可用性与无障碍 · 15 | 10 / 10 / 10 | 15 |
| 工程质量与复用性 · 10 | 10 / 8 | 9 |
| **总分** | | **96** |

扣分依据：交互④无取消入口、success 需宿主或定时复位（8）；动效②底色、文案、字形三者同时变化，确定进度弧的顺滑度取决于宿主更新粒度（8）；布局②预留最宽文案使短文案状态下字形与文字间距偏大（8）；工程②多实例同页未单独截图验证，仅由 scoped 类名与无全局 id 保证（8）。

独立设计评审（不计分）：

- **视觉美感：可接受**。干净克制、状态色明确；画廊里单独一颗按钮略 plain，靠真实面板上下文成立。
- **设计质感：优秀**。一枚圆环字形贯穿四态，宽度预留与保焦点都是近看才发现的做工。
- **创意表现：可接受**。core 轨的成熟模式，价值在完成度而非新机制，这一点如实定位。
- **动效美感：优秀**。文案滚动、进度弧生长、对勾描画是同一个对象的连续变形，失败轻抖一次即停。

结论：总分 96 ≥ 90、四道否决全过、四项设计评审均为优秀或可接受，可入库。

## 精简预览

React 详情默认直接展示发布场景卡（真实语境默认可见）；卡下分段控件切换发布/结算，模拟失败、品牌换肤、禁用为开关（fix9-c 改版，见文末）。最小用法为 `<SettleButton labels={{idle:"保存"}} onAction={save} />`，save 返回真实的 Promise。默认演示只模拟请求。

对照 8bdd968，去掉了首屏的业务摘要和测试选项，保留按钮字形、滚动状态与完整应用场景。Edge 桌面与触屏模拟实测提交、成功、模拟失败和重试成功。原组件接口和 HTML 默认使用方式不变。

## 改版记录（2026-12-23，fix9-c 视觉评审修复）

机制与槽位不变（四态状态机按钮、发布/结算两场景），只修评审点名问题：默认直接展示发布场景卡，场景切换降为卡下分段控件；模拟失败/品牌换肤/禁用改开关样式，与场景分段语义分开，不再同为黑底 chip；品牌换肤改实心品牌紫 + 白字（只换色相与圆角，尺寸布局不变），保住主 CTA 层级；开启「模拟失败」立即自动跑一次失败演示（`prefers-reduced-motion` 或禁用时只更新提示文案）；成功态去掉点击暗示（默认光标、无 hover 提亮、字重收敛），idle/error hover 明度反馈带过渡；新增禁用态开关演示（禁用去饱和）；卡下只留一行产品语气文案，删除开发者日志口吻。

改版前后五项对比（同条件：桌面 1280 + 390、发布场景默认态；分数不抵消退步，逐项判断）：

| 项 | 改前 | 改后 | 判断 |
| --- | --- | --- | --- |
| 视觉吸引力 | 首屏孤按钮 + 「场景与测试」入口，语境藏在展开后 | 发布卡默认可见，主按钮在真实面板里 | 提升 |
| 设计质感 | 品牌换肤白底紫字，CTA 层级塌陷；chip 全黑底 | 实心品牌色 + 白字；分段/开关语义分形 | 提升 |
| 动效表现力 | 模拟失败开了没反应，要再点主按钮 | 开关开启即跑一次失败，调参即时可见 | 提升 |
| 原创辨识度 | 圆环字形四态 | 不变 | 持平 |
| 交互体验 | 无禁用态演示；成功态仍像可点；提示含 onAction 黑话 | 禁用开关、成功态收敛、一行产品文案 | 提升 |

实测：`npm run build` 通过；Playwright 脚本 `check-fix9-c.mjs`（桌面 1280 + 390）本件 15 项断言全过（默认卡可见、无展开门、分段/开关语义、品牌色 rgb(109,75,216)+白字、hover brightness、失败自动跑、成功光标、禁用、结算切换、无横向溢出），无控制台错误。截图存 `fix9-shots/c/settle-*`。
