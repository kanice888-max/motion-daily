# 字幕同步轨 Caption Track

播放时当前字幕行高亮并自动滚到中间，点任意一行跳到那一刻，进度条可拖。落地课程视频字幕、播客逐字稿，替代与播放脱节的静态字幕列表——读到哪、播到哪，一眼对齐。演示课程与播客均为虚构。

## 灵感与转化

独立构思，未使用灵感卡。未进素材库，未追溯任何原作或源码。

## 专项查阅（本轮试查）

- COMPONENT.md §2 容器适配「以宿主空间决定紧凑表现」→ 直接决定窄容器行为：容器查询在 340px 以下隐藏时间戳列，保住字幕文字与播放键；§3 性能与资源 → 离屏/页面隐藏暂停时钟，卸载取消 rAF 与观察器。
- INTERACTION.md §4 键盘与触控 → 每行是原生 button、进度是原生 range、播放键有可访问名称，键盘可走完播放/跳行/拖进度；当前行不靠颜色单独表达（字重 + 左侧标记 + aria-current）。
- design.md §1 轮廓与层级 + §3 等宽数字 → 说话人标签贴近正文、时间戳等宽不跳位，当前行靠底色与字重立层级。
- MOTION.md §1 时长与缓动「计时可用线性映射」→ 时钟线性推进；查了 §2 弹簧与落点，未用——字幕同步是精密时间映射，过冲会让高亮与声音错位。减少动态时自动滚动改即时定位（§4 强制要求）。
- PREVIEW.md §2 列表与详情 → 隔离预览即完整可播控件，第一帧第一行可点、播放键明确；调参改倍速时 demo 自动起播让变化可见（§3）。

## 查重

两库（catalog 37 + trials 19）无字幕/逐字稿同步控件；与波形裁剪（选段编辑）、分档定位（视频分档跳转）、章节阅读器（长文章节）机制骨架不同——本件是时间→行映射的持续同步。

## 用法

React：

```tsx
<CaptionTrack
  lines={[{ id: "l1", start: 0, end: 4, speaker: "讲者", text: "…" }]}
  speed={1}
  onSeek={s => player.seekTo(s)}
/>
```

HTML：

```html
<md-muse-caption-track speed="1" tone="ink"></md-muse-caption-track>
```

事件：`caption-track-seek`（`detail.seconds`）、`caption-track-active`（`detail.id`）。

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `lines` | `CaptionLine[]` | 必填 | `{ id, start, end, text, speaker? }`，秒 |
| `duration` | `number` | 末行 end | 总时长（秒） |
| `speed` | `number` | `1` | 倍速 |
| `tone` | `"paper" \| "ink"` | `"paper"` | 配色 |
| `playing` / `defaultPlaying` | `boolean` | `false` | 受控 / 非受控播放 |
| `onPlayingChange` / `onSeek` / `onActiveChange` | handler | — | 回调 |
| `label` | `string` | `"字幕同步轨"` | 无障碍名称 |

## CSS 变量

| 变量 | 默认（paper） | 说明 |
| --- | --- | --- |
| `--md-caption-bg` | `#f6f1e8` | 背景 |
| `--md-caption-fg` | `#2b2620` | 文字 |
| `--md-caption-muted` | `rgba(43,38,32,.55)` | 非当前行 |
| `--md-caption-active` | `#fffdf8` | 当前行底 |
| `--md-caption-accent` | `#c8502e` | 播放键 / 当前标记 |
| `--md-caption-radius` | `20px` | 圆角 |

依赖：react / react-dom ≥ 18，无其他运行时依赖。源码：`CaptionTrack.tsx`、`caption-track.css`、`demo.tsx`、`embed.tsx`。

## Design Review

试作，免逐项计分；完成三处实测与两项质量自验。

1. **本体独立可用**：默认导出只有播放条、字幕列表与当前行播报，数据全由 `lines` 传入；实测课程字幕与播客逐字稿两种宿主、双实例独立播放。
2. **视觉完整精致**：当前行底色 + 字重 + 左标记三重区分，时间戳等宽，窄容器自动收起时间戳列，首帧即可播可点。

四道否决：内容可替换（课程 ↔ 播客两套数据成立）；两种真实布局实测（整卡 + 390/300 窄容器）；零改码接入（公开 Props / 属性）；core 轨道、独立实现、两库查重无同类。

实测：构建通过；自动化检查覆盖播放高亮推进、点行跳转、进度拖动、倍速调参起播可见、播完停稳与重播、390/300 无溢出且时间戳列收起、reduced-motion 即时滚动、HTML 嵌入事件、无控制台错误。未验证：与真实音视频元素的时钟同步（本件自带时钟，宿主以 onSeek 对齐）。
