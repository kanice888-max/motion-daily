# Gear Dial · 三档变速旋钮

- **轨道**：`original` 原创机制款 · 分类 `inputs` · Muse 作品（2026-12-22 创作，2026-12-23 按评分审计修复）
- **槽位**：需要「先粗调、再微调」的数值调节——亮度、音量、温度、曝光。
- **原创机制一句话**：半径即档位——手指所在的圈决定传动比，同一次手势内滑到不同圈即可换挡，动效（圈层点亮、惯性滑行）直接参与调节逻辑。

一个旋钮、三种速度：按住画圈拖动时，指针所在的那一圈决定档位——外圈微调（×0.25）、中圈标准（×1）、中心快速（×4）。先在中心大步扫到目标附近，再滑到外圈慢慢对准，不需要按住 Shift 或切换模式。快速甩动松手后旋钮带惯性继续转并平稳收尾；当前档位只由右上角徽标表达，面板无常驻说明文字。

[React 预览](https://kanice888-max.github.io/motion-daily/muse-gear-dial/) · [独立 HTML 页面](https://kanice888-max.github.io/motion-daily/muse-gear-dial/demo.html)

## 落地四问

- **放哪**：智能家居/媒体/创作工具里高频的数值调节面板，替代滑杆或单速旋钮的位置。
- **谁用、频率**：调灯光、音量、温度、曝光的用户，每天多次；常见诉求是「先快速接近、再精确停靠」。
- **替代什么**：替代单速旋钮（细调要靠修饰键/长按）和长滑杆（精确停靠要反复来回蹭）。三档传动比压缩进同一个手势，换挡不松手。
- **为什么采用**：粗调与微调一次手势完成，减少来回修正；接口是标准受控/非受控数值控件（`value` + `defaultValue` + `onChange`），宿主接入成本与普通 slider 相同。

## 三个上线位置

1. **智能家居 App**：灯光亮度、空调温度面板（demo 为亮度，README 示例为温度）。
2. **音频/视频编辑器**：音量、声像、曝光等需要粗扫 + 精修的参数。
3. **修图/绘图工具**：笔刷大小、不透明度等手感型参数，配合键盘步进。

## 操作

- 鼠标/触屏：按住旋钮画圈。标准档转一整圈走半个量程；外圈一圈只走 1/8 量程，中心一圈走两倍量程（会被两端钳住）。当前档位看右上角徽标，拖动时对应圈层点亮。
- 甩动带惯性：松手后按释放速度滑行并衰减停稳；按住不动再松手不会误甩；系统取消手势（pointercancel）不带惯性；到两端停在边界上不回弹。
- 键盘：Tab 聚焦后方向键走 1/100 量程，Shift + 方向键 / PageUp / PageDown 走 1/10，Home/End 到两端。
- 无障碍：`role="slider"`，`aria-valuetext` 含数值与当前档位，`aria-description` 说明三圈档位；`disabled` 时不可聚焦、不可操作。
- 系统启用减少动态效果（prefers-reduced-motion）时，甩动不再带惯性。

## 调研与查重

2026-12-22 来源（只取原则、不复制成品）：

- CHI 2018《KnobSlider》研究指出旋钮适合精细调节、滑杆适合快速定位，专业用户会在粗调与细调之间切换形态。Gear Dial 把这种切换压缩进同一个手势：半径即档位。http://www.anneroudaut.fr/papers/kim_CHI18a.pdf
- 数字调音台的旋钮交互案例中，接触点离旋转中心越远、精度越高，并用外圈指示环扩大触控面积、把数值读数放回中心。本组件的外圈微调与中心读数沿用了这一物理直觉。https://www.redmoux.com/case-studies/rotary-design

2026-12-23 修复时定向查重（6 大标杆库）：Animate UI 的 Slider 是线性滑杆（拖动跟随、按下滑动到目标），无旋钮/分档传动比。https://animate-ui.com/docs/primitives/base-ui/slider React Bits 有刻度环甩动表盘（Comet Dial，索引核对），为单一传动比 + 速度拖尾；Motion-Primitives、Magic UI、Cult UI、Fancy Components 检索未见半径分档旋钮。http://devlibraries.com/components/knob

结论：旋钮本身是成熟品类；本件的原创点是「半径即档位」的三档传动比与手势内换挡，与单速旋钮、线性滑杆均不同。独立编写，未复制源码。

## API

第二套业务数据（空调温度 + 深色主题，与 `demo.tsx` 的亮度不同）：

```tsx
import {useState} from "react"
import {GearDial, type GearDialChange} from "./GearDial"

export function Thermostat() {
  const [temp, setTemp] = useState(24)
  return (
    <GearDial
      label="空调温度"
      unit="°C"
      min={16}
      max={30}
      value={temp}
      style={{
        "--md-gear-bg": "#1d2733", "--md-gear-surface": "#2a3644",
        "--md-gear-text": "#e8eef4", "--md-gear-accent": "#4cc2ff",
        "--md-gear-on-accent": "#0b1620", "--md-gear-radius": "20px",
      } as React.CSSProperties}
      onChange={(c: GearDialChange) => setTemp(c.value)}
    />
  )
}
```

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `label` | `string` | `"调节"` | 名称与无障碍标签 |
| `unit` | `string` | `"%"` | 单位 |
| `min` / `max` | `number` | `0` / `100` | 量程 |
| `value` | `number` | — | 受控值；设置后由宿主经 `onChange` 更新 |
| `defaultValue` | `number` | 量程中点 | 非受控初始值 |
| `disabled` | `boolean` | `false` | 禁用：不可聚焦/拖动/键盘，惯性立即停止 |
| `style` / `className` | `CSSProperties` / `string` | — | 换肤入口，覆盖 `--md-gear-*` 变量 |
| `onChange` | `(change) => void` | — | 每次变化回调，含取整后的 `value` 与当前档位 `gear`（fine/standard/coarse） |

普通 HTML：`value` 属性设初始值，元素属性 `el.value = n` 为受控值，事件 `gear-dial-change`。

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/muse-gear-dial/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/muse-gear-dial/embed.js"></script>
<md-muse-gear-dial label="亮度" unit="%" value="42"></md-muse-gear-dial>
<script>
  document.querySelector("md-muse-gear-dial")
    .addEventListener("gear-dial-change", e => console.log(e.detail))
</script>
```

HTML 端换肤用后代选择器覆盖变量：`md-muse-gear-dial .md-gear { --md-gear-bg: #1d2733; }`。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-gear-bg` | `#e7eedd` | 面板底色 |
| `--md-gear-surface` | `#f8f4ea` | 表盘表面（圈层色由文字色与其派生） |
| `--md-gear-text` | `#22301f` | 主文字、指针（旧变量 `--ink` 仍可覆盖） |
| `--md-gear-muted` | 文字色 62% | 单位等次级文字 |
| `--md-gear-border` | 文字色 16% | 表盘描边 |
| `--md-gear-accent` | `#e4572e` | 弧线、刻度、档位徽标（旧变量 `--accent` 仍可覆盖） |
| `--md-gear-on-accent` | `#ffffff` | accent 之上的文字 |
| `--md-gear-radius` | `28px` | 面板圆角 |
| `--md-gear-shadow` | 柔和投影 | 面板投影 |

## 四道否决题

- **换数据**：通过。demo 用亮度（0–100%），README 用空调温度（16–30°C、受控、深色主题），结构与手势不变，已实测渲染。
- **三插槽**：通过。智能家居面板、音视频编辑器参数、修图工具参数。
- **零改码接入**：通过。标准数值控件接口（`value`/`defaultValue`/`onChange`/`disabled`），只看 Props 即可接入真实状态；HTML 端靠属性与 `el.value`。
- **轨道校验**：`original`。半径分档传动比参与操作逻辑，与 6 大标杆库及仓库历史无同质撞脸，见查重。

## 评分记录（AGENTS.md 综合评分）

改前（2026-12-23 审计）：交互 35 / 动效 26 / 布局 25 = **86**。扣分：画圈与半径档位需学习（入口 -2）、惯性收尾偶有过冲感（收尾 -2）、三组档位说明加整段解释常驻（主次 -2）、CSS 变量仅 `--accent`/`--ink` 且面板底色写死（适配 -2）。

改后复评（2026-12-23，本次修复后实测）：

| 操作入口 | 操作结果 | 边界处理 | 中断恢复 | 动作目的 | 连续响应 | 收尾稳定 | 信息主次 | 对齐间距 | 容器适配 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 8 | 10 | 9 | 10 | 9 | 9 | 9 | 9 | 9 | 9 |

交互 36 / 动效 27 / 布局 27 = **90**，四道否决全过，达到发布线。

逐项扣分：入口 -2（画圈 + 半径档位需试一次才懂，徽标与无障碍说明只能缓解）；边界 -1（`min ≥ max` 退化量程无专门提示）；动作目的 -1（刻度顿挫脉冲偏装饰）；连续 -1（手势内换挡瞬间速度比跳变，位置连续）；收尾 -1（快甩滑行约 +7，精确停靠仍需外圈微调）；主次 -1（徽标与圈层高亮重复表达档位）；对齐 -1（徽标定宽后短文本两侧留白）；适配 -1（读数字号固定，极窄容器下占比偏大）。操作结果 10 与中断恢复 10：显示/回调一致；按下、键盘、pointercancel、disabled 均可立即打断惯性且不误甩，实测核对。

验证（2026-12-23，隔离副本）：`npx tsc --noEmit` 通过；`node build.mjs` 通过；Chromium 实时驱动（CDP）脚本化操作：常驻图例与说明已删除、只剩档位徽标且 `aria-valuetext`/`aria-description` 保留；标准档快甩 42→释放 59→滑行 61/64/65/66 约 450ms 停稳且不再漂移；按住停顿后松手不误甩；pointercancel 无惯性；甩到上限停在 100 不回弹；键盘 End→100、方向键步进准确；disabled 后不可聚焦且拖动无变化；受控 `value` 与温度第二套数据 + 深色变量渲染正确；桌面/390 手机截图无溢出。未验证：真实触屏设备手感。

## 设计复盘

- 初版把「微调/标准/快速」标签叠在表盘顶部，与刻度和指针相撞；改为表盘下方图例胶囊。2026-12-23 审计指出图例加整段解释常驻、与徽标重复，本次整体删除，只留当前档位徽标，档位说明移入无障碍描述。
- 初版当前档位圈层常亮成大片鲑鱼粉，静止时喧宾夺主；改为只在拖动/惯性转动时点亮。
- 指针初版从中心贯穿到边缘，横切所有圈层；缩短为外段指针，中心读数不再被压住。
- 合成/已释放指针调用 `setPointerCapture` 会抛错并中断手势，改为容错捕获。
- 2026-12-23 审计修复：补齐面板底色/表面/文字/边框/主色/圆角变量与 `style` 入口（圈层色由变量派生，旧 `--ink`/`--accent` 保留兼容）；惯性收尾修正——释放速度改时间加权平滑、停顿后松手不误甩、衰减加强、到端停死不回弹、pointercancel 不带惯性；补受控 `value` 与 `disabled`。机制不变。

> 2026-12-22 按作者决定恢复至 design.md 对齐前版本；本次修复不做 design.md 对齐。


## 评分复核（2026-12-23，新版 20 项量表）

仓库评分规则在修复期间更新（2d38d48）：20 项原始分仅 10/8/5/0 四档，六维度实得分 = 原始分之和 ÷ 2。本节取代上文旧十项评分。改前（旧量表）86 分；改后实测（桌面 1440 + 手机 390、React 页与 demo.html、核心交互、reduced-motion、无溢出无控制台错误）：交互 8/10/10/10/10=24，动效 8/10/8=13，布局 10/10/8=14，美感 10/10/10/8=19，质感 10/8/10=14，创意 10/10=10，总分 **94**。四道否决题结论见上文（均通过）。剩余扣分：画圈与半径档位需试一次；快甩滑行仍需微调；徽标与圈层重复表达。
