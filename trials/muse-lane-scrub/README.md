# Lane Scrub

- **轨道**：`original` 原创机制款 · 分类 `media` · Muse 隔离试验
- **槽位**：长视频/音频里精确定位一个时刻——剪辑、回看、找帧。

一句话：暗色影院式画面上常显四条精度档位带（刻度越密越精细），用户左右拖动定位，手指纵向位置决定档位——上半区精细（×0.1 / ×0.35），下半区快速（×1 / ×2.5），当前档高亮、时间码旁亮出倍率徽标，不用抬手就能先粗找、再细调；下方是带齿孔的胶片章节条。

本版为重做版（同题对比）：档位带常显可学、刻度密度编码精度、胶片条章节、左上大时间码。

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
- 本件区别：把纵向位置做成**常显的四条精度档位带**（刻度密度随精度变化），拖动时整组提亮并高亮当前档，档位参与时间换算逻辑（同一横向位移在不同档位走不同时长）；下方章节条可点选跳转。独立编写，未复制源码。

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
| `--md-ls-surface` | `#14171d` | 舞台底色 |
| `--md-ls-fg` | `#f2f0ea` | 主文字 |
| `--md-ls-muted` | `#6b7280` | 时间文字 |
| `--md-ls-border` | `rgba(255,255,255,.12)` | 边框 |
| `--md-ls-accent` | `#ffb020` | playhead、倍率徽标与焦点环 |
| `--md-ls-lane / --md-ls-lane-active` | 白色半透明 | 档位带与当前档 |
| `--md-ls-radius` | `14px` | 画面圆角 |

## 四道否决题

- **换数据**：通过。demo 是发布会录像（128 秒），README 是监控回看（420 秒），机制与结构不变。
- **三插槽**：通过。剪辑、课程回放、监控回看。
- **零改码接入**：通过。受控 `value/onChange/onScrubEnd` 直接接媒体元素。
- **轨道校验**：`original`。可见精度档位带参与定位换算，与 6 大标杆库的滚动 scrub / 章节预览及仓库已有作品（Gear Dial 旋钮换挡、Seat Ribbon 选座）机制不同。

## 设计复盘（自有标准）

- **判断依据**：能落地四问 + 干净克制 + 亮点服务落地。上一版档位带平时隐藏，第一次用的人根本不知道有精度档位——亮点藏起来等于没有。本版让档位带常显，刻度密度直接编码精度（越密越细），静止画面就把操作方式说清了。
- **与上一版区别**：浅色风景画+左下时间胶囊改为暗色影院舞台+左上大时间码+左下大章节名；章节条改为带齿孔的胶片条、段内带章节名；当前倍率在拖动时以徽标出现在时间码旁。
- **实测修正**：保留 `style` 换肤入口；demo 换肤改为覆盖 accent/当前档/圆角 3 个变量的品牌色验证。章节名过长时段内文字裁切、aria-label 仍完整。
- **验收范围**：桌面 1440 / 手机 390、React 页与 demo.html、指针拖动四档、章节点选、键盘、reduced-motion、两套业务数据。未验证真实触屏设备手感与真实 `<video>` 同步。
