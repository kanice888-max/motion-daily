# 状态形变标 Status Glyph

任务状态图标原位形变：同一套描边骨架（两条笔画 + 一圈圆环）在排队时钟、进行圆点、完成对勾、失败叉号、暂停双杠之间连续变形，圆环弧长始终表示完成比例——失败时红弧停在出错的位置，而不是整圈变红。轨道：**original**（feedback）。

## 落地场景

- **放进哪**：文件同步/上传队列、AI 生成任务列表、订单履约与导出任务的每一行行首，替代「时钟 / spinner / 对勾 / 叉号」四张图标硬切换。
- **谁用、多频繁**：盯着队列等结果的人，每次状态变化都扫一眼；长列表里图标硬切换会让眼睛重新定位，形变让同一行保持同一视觉对象。
- **替代什么**：图标字体/图片按状态换图（跳变、无进度信息），或 spinner + 百分比文字两处信息。圆环弧长把「到哪了」和「什么状态」合并在一个标里，失败弧停位直接回答「死在哪一步」。
- **为什么采用**：一个组件、两个 Prop（`status` + `progress`）接入；形状本身区分状态（单色方案可验），不靠颜色单独表达；形变可随时打断改向，快速连切不积压。

三个可直接上线的页面位置：网盘同步队列行首、AI 绘图任务中心卡片角标、电商后台订单履约状态列。

## 灵感与查重

定题前按任务书运行 `node scripts/radar.mjs --author muse`，浏览 8 张抽象卡。采用 2026-12-29-04 的核心规律「同一描边骨架在语义状态间形变，颜色只作辅助，切换可随时打断改向」，并把它落到高频任务队列槽位：骨架具体化为两条笔画 + 圆环，圆环弧长承担完成比例，失败保留停位弧——这是与卡片的距离（卡片未规定载体、进度编码与失败语义）。未查素材库、原作演示或源码。其余卡片未采用：动态排版类（25-02、24-07、28-03）与库内 Dot 文字作品（Contour Type、Aperture Type、Paragraph Loom）机制接近；24-05 动量指示与本库 Elastic Tabs 同槽；29-01 天气占输入框、29-03 顺序门控、24-06 可拨分隔线落地价值弱于任务状态槽位。

两库查重：Save Pulse 是自动保存专用五态（含文案与重试、旧请求防覆盖），Settle Button 是按钮内提交反馈，Pulse Stamp 是进度印章（刻纹 + 中心符号），Trace Receipt 是多节点流程回执。本件是无文案、无业务逻辑的状态**原语**，靠笔画形变 + 弧长编码，可嵌入任意行/卡片，与上述骨架不同（手势无、状态模型为单任务五态 + 比例）。

## 用法

React（订单履约列，与演示的文件同步 / AI 生成两套数据不同）：

```tsx
import { StatusGlyph } from "./StatusGlyph"

function OrderState({ order }: { order: { stage: "queued" | "working" | "done" | "error" | "paused"; picked: number } }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      <StatusGlyph status={order.stage} progress={order.picked} size={22} />
      {order.stage === "error" ? `拣货中断 · 已拣 ${order.picked}%` : "拣货中"}
    </span>
  )
}
```

普通 HTML（无需预装 React）：

```html
<link rel="stylesheet" href="embed.css" />
<md-muse-status-glyph status="working" progress="62" size="32"></md-muse-status-glyph>
<script src="embed.js"></script>
<script>
  const el = document.querySelector("md-muse-status-glyph")
  el.addEventListener("status-glyph-settle", e => console.log("落定", e.detail.status))
  el.setProps({ status: "error", progress: 68 }) // 红弧停在 68%
</script>
```

源码：`StatusGlyph.tsx`（组件，入口导入 `status-glyph.css`）、`embed.tsx`（唯一自定义元素 `md-muse-status-glyph`，断开卸载）、`demo.tsx`（演示层，示例数据与模拟定时器只在这里）。依赖 react / react-dom ≥ 18，无其他运行时依赖。

## 参数

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `status` | `"queued" \| "working" \| "done" \| "error" \| "paused"` | `"queued"` | 当前状态，变化时原位形变，可中途改向 |
| `progress` | `number`（0–100） | — | 圆环弧长比例；`working` 时省略为不确定旋转弧，`done` 恒闭环，`queued` 忽略该值只留淡轨，`error` 保留停位 |
| `size` | `number` | `28` | 宽高 px |
| `strokeWidth` | `number` | `2` | 24 单位 viewBox 内描边宽 |
| `scheme` | `"signal" \| "mono" \| "soft"` | `"signal"` | 语义色 / 石墨单色 / 柔和色 |
| `duration` | `number` | `420` | 形变时长 ms |
| `label` | `string` | 状态文案 | 无障碍名称；`working` 带进度时为「进行中 N%」 |
| `decorative` | `boolean` | `false` | 旁已有状态文字时隐藏于辅助技术 |
| `onSettle` | `(status) => void` | — | 形变落定回调（挂载不触发）；HTML 端为 `status-glyph-settle` 事件 |

HTML 端属性 `status` / `progress` / `size` / `scheme` / `label`，或 `data-props` JSON / `setProps()` / `props` 赋值；`replay()` 从排队形重演形变。

## CSS 变量

| 变量 | 默认（signal） | 用途 |
| --- | --- | --- |
| `--md-glyph-queued` | `#7c8798` | 排队色 |
| `--md-glyph-working` | `#3b5bdb` | 进行色 |
| `--md-glyph-done` | `#1f9d63` | 完成色 |
| `--md-glyph-error` | `#d64545` | 失败色 |
| `--md-glyph-paused` | `#d9930d` | 暂停色 |
| `--md-glyph-mono` | `#3a4356` | mono 方案统一色 |
| `--md-glyph-track` | `currentColor` | 圆环底轨色 |
| `--md-glyph-track-opacity` | `0.18` | 底轨不透明度 |

配色理由：状态标靠语义色扫读（蓝进行、绿完成、红失败、琥珀暂停、灰排队），底面用冷灰白让语义色成为唯一信息色，不做装饰性配色。

## Design Review（2026-12-29，最新版 AGENTS.md 全量验收）

**两项强制质量**：①本体独立可用——组件只含骨架、形变与语义，队列、文案、模拟定时器全在 demo 层；独立宿主实测两种布局（240px 深色侧栏订单行 + 品牌变量、900px 表格行 + mono）均只用公开接口成立，双实例隔离、卸载重挂恢复。②视觉完整精致——五态在 20–72px 均可辨，中间帧笔画连续无跳变，失败弧停位可读。

**四道否决题**：①换数据——文件同步、AI 生成、订单履约三套数据结构不同（队列行/任务卡/状态列），形变与弧长语义不变，过。②最小接入与真实页面——React 两 Prop 接入、HTML 属性接入均实测，宿主只供状态与比例，过。③零改码——只用 Props/属性/事件/CSS 变量，无私有节点依赖，过。④轨道校验——original，独立编写；原创点为两笔画骨架五态形变 + 弧长编码完成比例（含失败停位），两库无同质撞脸（见查重），过。

**量化评分**（20 项原始分，规则版本 763e48a）：

| 维度 | 原始分 | 得分 |
| --- | --- | --- |
| 合理的交互 · 30 | 10 / 10 / 10 / 8 / 10 / 10 | 29 |
| 动效流畅性与连续性 · 25 | 10 / 10 / 10 / 10 / 10 | 25 |
| 内容可读性与布局适配 · 20 | 10 / 10 / 8 / 10 | 19 |
| 可用性与无障碍 · 15 | 8 / 10 / 10 | 14 |
| 工程质量与复用性 · 10 | 10 / 10 | 10 |

技术原分 97，创新分 3（同一骨架形变明显改善长队列扫读，失败弧停位是常规换图没有的信息），综合总分 97 × 0.95 + 3 = **95.15**。扣分依据：交互④极小尺寸（<16px）笔画细节未专项验证（8）；排版③超长任务名靠宿主省略号、组件不处理（8）；无障碍①展示原语本身不可聚焦，键盘路径在宿主与调参面板（8）。

**独立设计评审（不计分）**：视觉美感优秀（单色描边 + 语义色克制）；设计质感可接受（圆环与笔画同宽，比例稳定）；创意表现优秀（形变即状态、弧长即进度）；动效美感优秀（轻微过冲落定，中途改向从当前笔画接续）。

**实测证据**（Playwright Chromium，自动化输入 + 截图观察）：详情页特色标与四行队列渲染；调参逐项实测——状态切失败路径形变、完成比例改弧长、尺寸 72px、石墨单色方案，均即时可见；队列全流程（开始同步→中途失败停在 68%→重试→全部完成）、AI 生成第二场景、深色变量切换、390px 无横向溢出；HTML 演示 `setProps` 形变并派发 settle、五态快速连切落点正确；`prefers-reduced-motion` 下即时落到叉号且无旋转/脉冲；列表卡片快速体验（状态 + 完成比例）可操作；控制台无错误。真机触控未验证（本件无触控手势，命中区由宿主决定）。

**视觉效果评审子智能体**：初审「修完再过」四条（调参改动不可见、排队弧语义矛盾、教学副文案、列表构图空），逐条修复（切状态/配色滚入视口、排队弧长强制 0、副文案换任务上下文、列表改迷你队列）；复审仍「修完再过」两条（滚动落点过头把调参面板推出画面、连续字段完成比例/尺寸改动看不到），再修为只滚到主标与调参面板头同屏（主标已可见不滚）、滑杆首次改动滚一次且再次改动不抢拖动，自动化 9/9（桌面/390 切状态与滑杆首次改动主标均进视口且面板头同屏）；终审**通过**，无阻断问题。
