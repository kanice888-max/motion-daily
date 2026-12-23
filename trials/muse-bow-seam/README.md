# Bow Seam

前后对比的分隔线会随拖动速度弯曲、松手弹直。慢拖时线近乎笔直、读数精确；快速扫过时线像被手带弯，弯幅随速度变化，停下后自己弹回直线——对比位置始终以线两端为准，不影响判断。

- 轨道：`original` · 分类：`media`（图片与媒体）
- 落地位置：修图/滤镜前后对比、装修与城市昼夜对照、产品改款对照。替代静态左右并排图或刚性分隔线滑杆：同一幅画面里直接对照，快速扫动时有手感反馈，慢拖时不丢精度。
- 独立设计：选题与机制独立构思，未查阅外部组件库、设计案例或趋势榜单，外部资料未使用。两库内部查重：与 Lane Scrub（视频进度精度档）、Image Drop（图片校验预览）、Fan Deck（扇形选卡）、Tideprint（等高线版画）、Line Reveal（逐行揭示）机制均不同；库内无前后对比分隔线作品。

## 最小调用

```tsx
import { BowSeam } from "./BowSeam"

<BowSeam before={before} after={after} value={pos} onChange={setPos} />
```

宿主负责提供两幅场景数据与外部布局；组件负责分隔线位置、弯曲物理、键盘与无障碍语义。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `before` / `after` | `BowScene` | 必填 | `{ label, caption?, sky: [top, horizon], building, orb, lit?, heights? }` |
| `value` | `number` 0–100 | — | 受控分隔位置（左侧占比 %） |
| `defaultValue` | `number` | `50` | 非受控初始位置 |
| `onChange` | `(value: number) => void` | — | 位置变化回调 |
| `bow` | `number` | `28` | 最大弯曲幅度 px；`0` 为刚性线 |
| `previewBend` | `number` | — | 外部驱动的分隔线弯曲 px（调参预览扫动用），设置时覆盖拖动弯曲 |
| `label` | `string` | `拖动查看前后对比` | 无障碍名称 |
| `disabled` | `boolean` | `false` | 禁用拖动与键盘 |
| `className` / `style` | — | — | 宿主样式与 CSS 变量注入 |

键盘：←/→ 移动 2%，Shift+方向键 10%，Home/End 到两端。`prefers-reduced-motion` 时线保持刚性。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-seam-accent` | `#c8502e` | 分隔线与手柄色 |
| `--md-seam-surface` | `#f6f1e8` | 舞台底色 / 焦点环内圈 |
| `--md-seam-fg` | `#2b2620` | 说明文字色 |
| `--md-seam-radius` | `18px` | 舞台圆角 |
| `--md-seam-ratio` | `16 / 10` | 舞台宽高比 |

## 第二套数据示例（与 demo 不同：季节对照）

```tsx
const spring = { label: "春", caption: "春：新绿", sky: ["#a8d8b9", "#eef7ee"], building: "#4a7a5c", orb: "#ffe08a" }
const autumn = { label: "秋", caption: "秋：枫红", sky: ["#e8b07d", "#f7e3c8"], building: "#8a4a32", orb: "#ff9a5c" }

<BowSeam before={spring} after={autumn} bow={36} label="拖动对比春秋" />
```

## HTML 接入

```html
<md-muse-bow-seam bow="36" label="拖动对比昼夜"></md-muse-bow-seam>
<script>
  document.querySelector("md-muse-bow-seam")
    .addEventListener("bow-seam-change", e => console.log(e.detail.value))
</script>
```

`data-props` 可传 JSON（`before`/`after`/`value`/`bow`/`label`）；元素提供 `replay()` 复位。

## 在线调参

playground 字段：无障碍名称（text）、弯曲幅度（range 0–60px）、分隔线颜色（select，陶红/墨绿/墨黑纯文字单选，不套整套配色的 swatches 波浪样本）；预设「刚性线」「柔线」。弯曲只在快速拖动时显现，静止改幅度/点预设/换颜色时演示自动扫动一次（刚性线保持笔直、柔线明显弯曲，线色短暂加粗高亮），改完当场可见；`prefers-reduced-motion` 时不扫动、只更新数值。

## 四道否决题

1. 内容可替换 ✓：demo 修图对比与昼夜对照两套数据，README 季节对照第三套；标签、配色、楼高均可换。
2. 两种真实布局实测 ✓：宽布局整卡（修图对比）与窄侧栏+说明文（昼夜，300px 舞台）均实测截图。
3. 零改码接入 ✓：React Props 与 HTML 自定义元素+事件均可完成，不改内部源码。
4. 轨道与独立实现 ✓：original，速度弯曲分隔线为独立机制，两库查重无撞机制。

## Design Review（2026-12-23 实测）

环境：本地构建预览（Chromium，1440×900 / 390×780 触屏 / reduced-motion 模拟），自动化 21/21 通过：默认位、慢拖定位、松手弹直、快拖弯曲、读数更新、方向键/Home/End、边缘标签淡出、第二布局与亮窗、深色换肤变量、调参字段、无横向溢出、触屏点按、减少动态刚性线、demo.html 渲染与点击、无控制台错误。截图目检：桌面、弯曲中、侧栏、390 四张，弯曲时裁切边缘与线一致。真实触屏拖动手感未验证。

量化评分（交互30/动效25/布局20/可用性15/工程10，20 项原始分 10/8/5/0）：

- 交互 28：入口10 反馈10 一致10 极值8（disabled 未单独截图） 中断8（pointercancel 已处理未模拟） 复位10
- 动效 23：同步10 流畅8（裁切多边形 17 点近似） 连续10 反向8 落点10
- 布局 19：归属10 变化10 长文案8（说明句单行） 窄容器10
- 可用性 14：键盘10 触屏8（点按已测、拖动未测） 名称与减少动态10
- 工程 8：一致8（HTML 默认场景与 demo 不同） 换肤隔离8（多实例未单独截图）
- **总分 92**

审美评语（不计分）：视觉美感——灰雾与晴空同构图对照，第一眼差异明确；设计质感——手柄与线同色、标签克制；创意表现——速度决定弯幅，亮点直接长在操作上；动效美感——弯曲方向与手势相反如滞后，松手弹直收尾干净。保留点：慢拖近直、快拖才弯的阈值感。
