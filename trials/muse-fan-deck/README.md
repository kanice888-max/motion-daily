# Fan Deck

一组卡片以底部为轴扇形展开，选中卡升起并置顶；点选、按住横拖扫选或方向键，在一叠候选里挑一张。`original` 轨 · cards 类 · Muse 隔离试验（2026-12-23）。

## 落地与最小调用

宿主给一组候选（模板、歌单、方案、封面），组件负责扇形排布、选中升起与扫选，宿主通过 `onChange` 接走选中 id。替代横向滚动条/网格平铺选一张：候选在同一视野内有主次，横拖扫选时选中卡连续升起，不用逐个点。

两种真实布局实测（demo 内可切换）：① 模板库宽布局（560px，5 张演示模板）；② 歌单侧栏窄布局（340px，4 张歌单含一张禁用）。同一组件、同一接口，只换 `items` 与容器宽度。

```tsx
import { FanDeck } from "./FanDeck"

<FanDeck
  items={[
    { id: "a", title: "方案 A", subtitle: "稳妥版", tone: "#c8502e" },
    { id: "b", title: "方案 B", subtitle: "大胆版", tone: "#1f6f5c" },
  ]}
  value={id}
  onChange={setId}
/>
```

第二套数据（与 demo 不同，电商选套餐）：

```tsx
<FanDeck
  label="选择套餐"
  items={[
    { id: "basic", title: "基础版", subtitle: "¥29/月", tone: "#3e7d6b" },
    { id: "pro", title: "专业版", subtitle: "¥79/月", tone: "#c8502e" },
    { id: "team", title: "团队版", subtitle: "¥199/月", tone: "#31579e" },
  ]}
  defaultValue="pro"
  onChange={(id) => setPlan(id)}
/>
```

HTML 接入：

```html
<md-muse-fan-deck label="选择方案" spread="9" lift="26"></md-muse-fan-deck>
<script>
  const deck = document.querySelector("md-muse-fan-deck")
  deck.items = [{ id: "a", title: "方案 A" }, { id: "b", title: "方案 B" }]
  deck.addEventListener("fan-deck-change", e => console.log(e.detail.id))
</script>
```

也支持 `data-props` JSON（`items/value/spread/lift/label`），页内调参（playground）声明在 `trials.json`，字段为 label/spread/lift，预览与两种代码共用当前配置。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `FanDeckItem[]` | 必填 | `{id,title,subtitle?,tone?,disabled?}` |
| `value` / `defaultValue` | `string` | 首个可用项 | 受控 / 非受控选中 id |
| `onChange` | `(id,item)=>void` | — | 选中变化回调（HTML 端派发 `fan-deck-change`） |
| `spread` | `number` | `9` | 相邻卡角度差（度） |
| `lift` | `number` | `26` | 选中卡升起像素 |
| `label` | `string` | `选择一张卡片` | radiogroup 无障碍名称 |
| `className` / `style` | — | — | 宿主透传，可注入 CSS 变量换肤 |

键盘：←/→/↑/↓ 移动（跳过禁用项）、Home/End 到首尾；roving tabindex 只有一个 Tab 点。空数组显示空状态；禁用项不可选且方向键跳过。`prefers-reduced-motion` 时取消过渡、即时落位。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-fan-surface` | `#fffdf8` | 卡面底色 |
| `--md-fan-fg` | `#1d1a16` | 主文字 |
| `--md-fan-muted` | `#8a8175` | 次级文字 |
| `--md-fan-accent` | `#c8502e` | 默认强调色（单卡可用 `tone` 覆盖） |
| `--md-fan-border` | `rgba(29,26,22,.14)` | 卡片描边 |
| `--md-fan-radius` | `14px` | 卡片圆角 |
| `--md-fan-card-w` / `--md-fan-card-h` | `128px` / `178px` | 卡片尺寸（≤480px 自动收小） |
| `--md-fan-step` | `63px` | 相邻卡横向错位（≤480px 为 42px） |

demo 深色换肤即覆盖 surface/fg/muted/border 四个变量实测。

## 独立设计与查重

独立构思：以卡组底部为共同转轴、横向错位+旋转成扇、选中升起置顶、横拖按距离扫选。核对两库：Dot 的 Tuck Card（拖入收纳）、Peel Ticket（折页）、Priority List（重排）与 Muse 的 Seat Ribbon（连座丝带）、Tether Triage（方向分诊）均非扇形选卡，无撞机制。本轮按新版规则未遍查外部标杆库（原创优先、初版后按需查重），未使用外部案例、源码或素材。

## 四道否决题

1. **内容可替换 ✓** 模板/歌单两套数据 + README 电商套餐第三套，结构不变。
2. **两种真实布局 ✓** 宽模板库与窄歌单侧栏均实测截图，宿主只给容器与数据。
3. **零改码接入 ✓** React Props 与 HTML 属性/事件均可完成选择，不改内部源码。
4. **轨道与独立实现 ✓** original：扇形转轴+升起+扫选为自有机制，两库查重无同质。

## Design Review（2026-12-23 新版规则）

实测环境：本地构建 preview，Playwright Chromium，桌面 1440×900、手机 390×780（触摸）、reduced-motion 模拟；React 详情页与 demo.html。自动化 16/16：默认选中、点选、读数同步、方向键/Home/End、横拖扫选 +2、窄布局换数据、禁用跳过、深色变量、桌面/390 无横向溢出、触摸点选、reduced-motion 无过渡、demo.html 渲染、页内调参字段可见、无控制台错误。截图目检发现并修复：初版扇形过收拢标题被遮（加横向错位、改层叠顺序）；容器 pointer capture 吞掉 click（改 window 监听拖动）；390px 扇面溢出（移动端收小卡片与错位步距）。

量化评分（交互30/动效25/布局20/可用性15/工程10，20 项原始分 10/8/5/0，维度=原始和÷2）：

- 交互 28：入口 8（扇形可点可拖，但扫选需首次尝试）、反馈 10、一致 10、边界 8（空/禁用已处理，长标题未做截断验证）、中断 10、复位/外部更新 10。
- 动效 23：同步 10、流畅 8（升起带轻微过冲，属设计意图但连续快速切换时略晃）、连续 10、反向 8、落点 10。
- 布局 17：归属 10、布局变化 8、长文案 8、窄容器 8。
- 可用性 14：键盘 10、触屏 8（重叠区命中靠露出部分）、名称/状态/reduced-motion 10。
- 工程 8：React/HTML 一致 8（HTML 无 items 时用内置三方案兜底）、换肤隔离 8（多实例未单独截图）。
- **总分 90**，四道否决全过。未验证：真实触屏手感。

审美评语（不计分）：扇形轮廓与升起选中一眼可辨，色点+编号给每张卡身份；非选中卡标题部分被遮是扇形的取舍，靠扫选逐张升起补齐。保留转轴与过冲手感，不为对齐整齐削弱扇形。
