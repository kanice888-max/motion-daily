# 验证码输入 · Code Entry

轨道：`core`（基础款） · 分类：`inputs` · 创作日：2026-12-25（Asia/Shanghai）

一位一格的验证码输入：打字自动跳格，粘贴整段自动分发，退格逐格回退；填满时六格从左到右依次落入强调色底，一眼看出「可以提交了」，不需要状态文字。宿主负责发码与校验，本体只负责输入。

## 落地场景

- 放进哪：短信/邮箱验证码登录页、支付确认、设备配对、找回密码的校验步骤——所有「输入一串短码」的页面。
- 谁用、频率：登录与支付是全产品最高频的校验动作，用户对一位一格的形态零学习成本。
- 替代什么：替代单个文本框（看不清填了几位、粘贴后要手动核对）和各业务线自己拼的格子输入（退格、粘贴、自动填充行为不一致）。
- 为什么采用：受控/非受控、数字/字母数字、隐藏输入、错误态都是公开参数，`onComplete` 可直接接自动提交；首格带 `autocomplete="one-time-code"`，系统短信自动填充可整段落入。

明天就能放的三个位置：① App 登录页短信验证码步骤；② 支付/转账确认的 PIN 输入（`masked`）；③ 电视/音箱配对页的四位字母数字配对码（`charset="alphanumeric"`）。

## 独立设计与查重

独立构思、独立实现，未复制外部成品或源码。两库查重：Muse 已有 Tag Spring（标签胶囊）、Gear Dial（旋钮）、Wave Trim（波形选段）等 inputs/media 作品，无验证码/分格输入；Dot 已有 Sweep Select（扫选键阵）、Time Slots（时段）、Privacy Veil（字段遮罩），机制均不同。本作的辨识点：填满时整排格子按位序错峰落入强调色底（45ms/格），完成状态由控件自身形变传达，不加状态标签；六位时第 4 格前留分组间隔，对应人读码的 3+3 分组习惯。

候选与淘汰（本轮）：① 验证码输入（core，选定——高频槽位、库内空白、完成态可由动效表达）；② 数字翻滚原语（core，淘汰——与 Dot Line Reveal 同属文字/数字原语且完成态反馈弱）；③ 命令面板（core，淘汰——浮层在列表预览中无法直接体验，且本轮时间不足以把焦点陷阱做到生产级）。

## API

最小调用（1–3 行）：

```tsx
<CodeEntry value={code} onChange={setCode} onComplete={verify} />
```

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `length` | `number` | `6` | 格数 |
| `value` / `defaultValue` | `string` | — / `""` | 受控 / 非受控当前码，可短于 `length` |
| `onChange` | `(value: string) => void` | — | 每次增删后回调完整字符串 |
| `onComplete` | `(value: string) => void` | — | 最后一格填满时回调一次 |
| `charset` | `"numeric" \| "alphanumeric"` | `"numeric"` | 字母数字自动转大写 |
| `masked` | `boolean` | `false` | 显示圆点（支付 PIN） |
| `error` | `boolean` | `false` | 宿主校验失败后置真：红框 + 抖动一次 |
| `label` | `string` | `"验证码"` | 无障碍名称（组与每格） |
| `disabled` / `autoFocus` | `boolean` | `false` | 禁用 / 首格自动聚焦 |
| `tone` | `"clay" \| "pine" \| "ink"` | `"clay"` | 强调色 |
| `className` / `style` | — | — | 透传，`style` 可覆盖下方 CSS 变量 |

键盘：方向键移格、Home/End 到首尾、Backspace 清当前格或回退一格、Delete 清当前格；粘贴任意文本只保留合法字符并从当前格分发。

## scoped CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-code-surface` | `#fffdf8` | 格子底色 |
| `--md-code-fg` | `#2b2620` | 字符颜色 |
| `--md-code-border` | `#ddd2bd` | 未填格边框 |
| `--md-code-accent` | `#c8502e` | 焦点环、完成态边框、光标 |
| `--md-code-soft` | `#f6e3d8` | 焦点光晕、完成态底色 |
| `--md-code-error` | `#b3261e` | 错误态边框 |
| `--md-code-radius` | `14px` | 格子圆角 |

覆盖 3–5 个变量（surface / fg / border / accent / soft）即可适配深色与品牌主题，演示的深色切换即如此实现。

## React 接入（第二套业务数据：支付 PIN）

演示用的是短信登录（六位数字）；下面是结构不同的支付确认（四位隐藏 PIN），只改公开参数、不改内部代码：

```tsx
import { CodeEntry } from "./CodeEntry"

function PayConfirm({ onPaid }: { onPaid: (pin: string) => void }) {
  const [pin, setPin] = useState("")
  const [wrong, setWrong] = useState(false)
  return (
    <section>
      <h2>输入支付密码</h2>
      <CodeEntry
        length={4} masked label="支付密码"
        value={pin} error={wrong}
        onChange={v => { setPin(v); setWrong(false) }}
        onComplete={v => (v === "0425" ? onPaid(v) : setWrong(true))}
      />
    </section>
  )
}
```

## HTML 接入

```html
<md-muse-code-entry data-props='{"length":6,"label":"验证码"}'></md-muse-code-entry>
<script>
  addEventListener("code-entry-complete", e => verify(e.detail.value))
</script>
```

`data-props` 支持 `length / value / charset / masked / error / tone / label / disabled`；事件 `code-entry-change`（`detail.value`）与 `code-entry-complete`。也可用 `el.props = {...}` / `el.setProps(next)` 原位更新、`el.replay()` 重置。

## Design Review

实测环境：独立测试台（esbuild 打包 demo/embed + Playwright Chromium），桌面 900px、窄屏 390px、深色、prefers-reduced-motion；自动化 19 项全过：初始值、打字跳格填满、完成态、提交成功、退格清格与回退、整段粘贴分发（`code: 135790` 只留数字）、错误态、方向键/Home、调参 length/tone/masked 即时可见、字母数字大写、390 无溢出、减少动态无 pop 动画、HTML 嵌入双实例独立与 `code-entry-complete` 事件、无控制台错误。实测中发现并修复快速连打丢字（跳格聚焦由 rAF 改同步）。

四道否决题：①换数据——短信登录（六位数字）与设备配对（四位字母数字）两套数据、README 支付 PIN 第三套，逻辑与结构成立；②两种真实布局——演示登录卡（420px）与配对卡（340px，深色）实测，宿主负责标题/按钮/校验，本体只负责分格输入；③零改码——三例均只用公开 Props；④轨道——core，独立编写，完成态错峰落色与 3+3 分组为本作细节。

量化评分（20 项原始分）：交互 10/10/10/8/10/10 得 29（极值/禁用未做专项自动化，扣 2）；动效 10/10/8/10/10 得 24（连续快速输入时 pop 重启动作略密）；布局 10/10/10/8 得 19（超宽容器格子封顶居中，两侧留白）；可用性 10/8/10 得 14（真实触屏手感未验证）；工程 8/10 得 9（仓库构建与列表预览待推送时验证）。总分 95。

独立设计评审：视觉美感可接受（克制、无堆效果）；设计质感可接受（格子比例与分组间距成立）；创意表现可接受（完成态由控件自身传达）；动效美感可接受（pop/错峰/抖动均服务状态）。
视觉效果评审子智能体：初审「修完再过」五条（完成/错误态难分、四位右缘不齐、tone 静止无反馈、错误文案占按钮、隐藏圆点太小），全部修复后复审「通过」；复审非阻断建议中演示文案随位数同步、圆点放大已采纳，四格固定格宽居中为有意设计保留。

未验证：真实触屏手感、系统短信自动填充、仓库 `npm run build` 与作品库列表预览（推送前补测）。
