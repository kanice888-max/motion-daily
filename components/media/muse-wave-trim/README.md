# 波形裁剪 · Wave Trim

`original` · media · 2026-12-24

拖选音频片段，边缘自动吸附静音低谷，剪切点落在停顿处而不是词中间。

## 落地

播客/访谈剪辑页、语音备忘裁剪、客服录音摘段、短视频配音选段。替代「两个时间输入框 + 反复试听微调」：波形本身就是时间轴，低谷即停顿，吸附让非专业用户也能把切点放在句间。宿主负责解码音频算 peaks、播放与导出；组件只负责选段。

候选淘汰：分段标签页（与 Route Fork 机制近）、手风琴（近 Fan Deck）、阅读进度（Dot 已占 scroll 槽位）。两库查重：无波形/音频选段作品（Lane Scrub 是视频定位档位，机制不同）。

## 最小调用

```tsx
<WaveTrim peaks={peaks} value={range} onChange={setRange} />
```

第二套数据（语音备忘，窄栏）：

```tsx
<WaveTrim peaks={memoPeaks} defaultValue={[0.14, 0.58]} tone="pine"
  onCommit={(range) => saveClip(range)} />
```

普通 HTML：

```html
<md-muse-wave-trim></md-muse-wave-trim>
<script>
  const el = document.querySelector("md-muse-wave-trim")
  el.props = { peaks, value: [0.22, 0.68] }
  el.addEventListener("wave-trim-commit", (e) => saveClip(e.detail.range))
</script>
```

## API

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `peaks` | `number[]` | 必填 | 0–1 归一化峰值，一柱一值，宿主由音频计算 |
| `value` / `defaultValue` | `[number, number]` | `[0.22, 0.68]` | 选段占全长的比例，受控/非受控 |
| `onChange` / `onCommit` | `(range) => void` | — | 拖动中 / 松手与键盘落定 |
| `playhead` | `number \| null` | `null` | 播放头比例，宿主驱动 |
| `snap` | `boolean` | `true` | 边缘吸附附近静音低谷 |
| `minSpan` | `number` | `0.04` | 最短选段比例 |
| `tone` | `"clay" \| "pine" \| "ink"` | `"clay"` | 强调色 |
| `label` / `disabled` | `string` / `boolean` | — | 无障碍名称 / 禁用 |

操作：拖两端调边界，拖选段内部整体移动，选段外划选新段；两端为 slider，方向键 1%、Shift 5%、Home/End 到边界。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-wave-accent` | `#c8502e` | 选段波形与把手 |
| `--md-wave-soft` | `#f3ddd2` | 选段底衬 |
| `--md-wave-bar` | `rgba(90,82,70,.38)` | 未选波形 |
| `--md-wave-head` | `#2b2620` | 播放头 |
| `--md-wave-radius` | `14px` | 圆角 |

## 四道否决

1. 内容可替换：播客/语音备忘两套 peaks 与时长，逻辑不变。✓
2. 两种真实布局：宽幅剪辑台 + 窄栏备忘卡，实测。✓
3. 零改码接入：公开 Props 与 HTML 事件，宿主不改内部。✓
4. 轨道与独立实现：original，低谷吸附选段为独立机制，两库无同类。✓

## Design Review

实测环境：本地构建预览（Chromium），桌面 1280 与 390，脚本 `hidden_files/testenv/test-wave-trim.mjs`，截图 `hidden_files/test-wave-trim/`。自动化 20/20：初始选段、拖端、划选、键盘、焦点、试听播放头、第二布局、调参 span/tone 即时可见、demo.html、列表预览直接拖选、390 无溢出、reduced-motion 页无报错。

量化评分（交互30/动效25/布局20/可用性15/工程10）：
交互 10/10/10/8/10/8 = 28（空 peaks 未单独演示、禁用态无演示入口）；动效 10/10/10/8/10 = 24（吸附跳变一步到位）；布局 10/10/8/10 = 19（极多柱时窄容器柱宽逼近下限）；可用性 10/8/10 = 14（把手命中宽 14px，靠整段拖拽兜底）；工程 10/8 = 9（多实例未单独截图）。总分 **94**。

独立设计评审：视觉美感可接受（单强调色、留白克制）；设计质感优秀（把手与底衬层级清楚）；创意表现可接受（低谷吸附长在操作上）；动效美感优秀（选段形变跟手、落定利落）。

未验证：真实触屏手感、真实音频同步（演示播放头为宿主模拟）。

视觉评审：首轮修完再过（窄容器溢出、单击毁选段、备忘调参无反馈、深色底带、停顿不可见），全修；复审确认五项成立，另挑换色毁选段、试听无限循环两项，已修并复测（tone 保留手动选段、试听一遍结束、自动化 20/20+4/4+2/2）。
