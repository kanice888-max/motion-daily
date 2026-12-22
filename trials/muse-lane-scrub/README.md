# Lane Scrub

- **轨道**：`original` 原创机制款 · 分类 `media` · Muse 隔离试验
- **槽位**：长视频/音频里精确定位一个时刻——剪辑、回看、找帧。

一句话：用户在画面上左右拖动定位，手指所在的纵向位置决定精度档位——上半区精细（×0.1 / ×0.35），下半区快速（×1 / ×2.5）；拖动时四条档位带显形，当前档高亮，不用抬手就能先粗找、再细调。

## 落地四问

1. **放哪**：视频剪辑器、课程回放、监控回看、播客章节定位的播放器区域。
2. **谁用**：剪辑者、学员、客服复盘人员；长素材里找一句话、一帧时高频使用。
3. **替代什么**：替代普通进度条的「一拖跳几分钟、来回蹭」和先放大时间轴再定位的两步操作。
4. **为什么采用**：一个手势同时控制位置与精度，学习成本是「往上滑更慢」这一句；接口是标准受控 `value/onChange`，宿主接 `<video>.currentTime` 即可。

## 三个上线位置

1. 移动端短视频剪辑：选封面帧、卡点裁剪。
2. 在线课程回放：定位老师讲某个知识点的那一秒。
3. 监控/行车记录回看：快速扫过长录像后精细停在事件帧。

## 调研与查重

- iOS 播放器的隐藏变速 scrub（手指离进度条越远越慢）是经典原理，但不可见、难发现：https://arthurhammer.de/2020/03/uislider-with-scrubbing-speeds/
- React Bits Frame Scrub 是滚动驱动的展示型 scrub，无精度档位：https://pro.reactbits.dev/docs/components/frame-scrub
- React Bits Chapter Rail 是章节缩略图跟随 playhead，解决的是预览不是精度：https://reactbits.dev/micro/chapter-rail
- 本件区别：把纵向位置做成**可见的四条精度档位带**，拖动时显形并高亮当前档，档位参与时间换算逻辑（同一横向位移在不同档位走不同时长）；下方章节条可点选跳转。独立编写，未复制源码。

## API

```tsx
import { LaneScrub, type LaneScrubFrame } from "./LaneScrub"

// 第二套业务数据（监控回看）：与 demo.tsx 的发布会录像不同
const frames: LaneScrubFrame[] = [
  { id: "night", time: 0, label: "凌晨", hue: 230 },
  { id: "motion", time: 142, label: "移动侦测", hue: 16 },
  { id: "door", time: 301, label: "门口停留", hue: 150 },
]

<LaneScrub
  frames={frames}
  duration={420}
  value={time}
  label="监控录像定位"
  onChange={({ time, rate, scrubbing }) => setTime(time)}
  onScrubEnd={time => videoRef.current.currentTime = time}
/>
```

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `frames` | `LaneScrubFrame[]` | 必填 | `{ id, time, label, hue?, src? }`，章节段与画面 |
| `duration` | `number` | 必填 | 总时长（秒） |
| `value / defaultValue` | `number` | — / `0` | 受控与非受控当前秒 |
| `label` | `string` | `"媒体定位"` | slider 无障碍名称 |
| `onChange` | `({time, rate, scrubbing}) => void` | — | 拖动中实时回调，rate 为当前档位倍率 |
| `onScrubEnd` | `(time) => void` | — | 松手/键盘/点选落定 |

键盘：←/→ ±1 秒，Shift+←/→ ±0.1 秒，PageUp/Down ±1/10 时长，Home/End 两端。
HTML：`<md-muse-lane-scrub duration="420" value="142" label="监控录像定位"></md-muse-lane-scrub>`，事件 `lane-scrub-change` / `lane-scrub-end`；`el.frames = [...]` 可赋值章节。

| `style` | `CSSProperties` | — | 宿主换肤入口，覆盖 `--md-ls-*` 变量 |

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-ls-surface` | `#ffffff` | 章节条背景 |
| `--md-ls-fg` | `#1c1e24` | 主文字 |
| `--md-ls-muted` | `#6b7280` | 时间文字 |
| `--md-ls-border` | `rgba(20,24,40,.12)` | 边框 |
| `--md-ls-accent` | `#e4572e` | playhead 与焦点环 |
| `--md-ls-lane / --md-ls-lane-active` | 白色半透明 | 档位带与当前档 |
| `--md-ls-radius` | `16px` | 画面圆角 |

## 四道否决题

- **换数据**：通过。demo 是发布会录像（128 秒），README 是监控回看（420 秒），机制与结构不变。
- **三插槽**：通过。剪辑、课程回放、监控回看。
- **零改码接入**：通过。受控 `value/onChange/onScrubEnd` 直接接媒体元素。
- **轨道校验**：`original`。可见精度档位带参与定位换算，与 6 大标杆库的滚动 scrub / 章节预览及仓库已有作品（Gear Dial 旋钮换挡、Seat Ribbon 选座）机制不同。

## Design Review

- **设计取舍**：第一眼是画面 + 左下时间胶囊，下方章节条说明全长结构；档位带平时隐藏，拖动才显形，避免常驻说明抢焦点。太阳位置随进度移动，让静止画面也能读出大致位置。
- **实际差距**：初版档位带标签在亮色画面上对比不足；实测还发现宿主外层覆盖 CSS 变量被组件默认值盖住、换肤不生效。
- **修改与复测**：档位标签加深并只在当前档用深色；新增 `style` 入口注入变量覆盖，暗色 accent 实测生效；胶囊保持左下、标签右对齐错开。同条件复测见测试结果。
- **换肤与异构复测**：demo 内置暗色变量切换（覆盖 5 个变量）；第二套监控数据在测试脚本中实际渲染并拖动验证。
- **验收范围**：桌面 1440 / 手机 390、React 页与 demo.html、指针拖动四档、键盘、reduced-motion。未验证真实触屏设备手感与真实 `<video>` 同步。
