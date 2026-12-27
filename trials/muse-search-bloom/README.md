# 搜索展开 Search Bloom

顶栏搜索平时只占一颗胶囊，点开平滑展开成输入框，建议逐条浮现；输入即过滤，键盘上下选、回车打开、Esc 收起并把焦点还给胶囊。

- 轨道：core · inputs，隔离试作（2026-12-28）
- 落地：文档站顶栏、商城顶栏、后台全局搜索。替代常驻宽搜索框占顶栏，或点图标跳独立搜索页。
- 来源：独立构思，未使用 Motion Radar 灵感卡，未查素材库/原作/源码。两库查重（catalog 49 + trials 20）无顶栏展开搜索类控件；与验证码输入（打字入格）、弹性标签（回车成胶囊）骨架不同。
- 配色：石板蓝——文档站是查资料的冷静场景，蓝是链接与可信的语义色，底色冷灰让胶囊在顶栏里安静不抢标题；森绿变体给商城的自然品类语境。

## 接入

React（与 demo 不同的第二套数据——课程平台）：

```tsx
import { SearchBloom } from "./SearchBloom"

<SearchBloom
  suggestions={[
    { id: "py", label: "Python 入门", meta: "32 课时" },
    { id: "ui", label: "界面设计基础", meta: "18 课时" },
  ]}
  placeholder="搜索课程…"
  onPick={item => openCourse(item.id)}
  onSearch={q => gotoResults(q)}
/>
```

HTML：

```html
<link rel="stylesheet" href="embed.css">
<md-muse-search-bloom duration="360" tone="slate"></md-muse-search-bloom>
<script src="embed.js"></script>
<script>
  document.addEventListener("search-bloom-pick", e => console.log(e.detail.item))
  document.addEventListener("search-bloom-search", e => console.log(e.detail.query))
</script>
```

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `suggestions` | `SearchBloomItem[]` | 必填 | 建议列表 `{id,label,meta?}` |
| `placeholder` | string | `"搜索…"` | 输入占位 |
| `defaultOpen` | boolean | `false` | 初始展开 |
| `duration` | number | `360` | 展开/收起时长 ms |
| `tone` | `"slate" \| "forest"` | `"slate"` | 配色 |
| `label` | string | `"搜索"` | 无障碍名称 |
| `onSearch` / `onPick` | 回调 | — | 回车搜索 / 选中建议 |

事件：`search-bloom-search`（detail.query）、`search-bloom-pick`（detail.item）。

## CSS 变量

| 变量 | 默认（slate） | 说明 |
| --- | --- | --- |
| `--sb-bg` | `#f2f5f9` | 胶囊底色 |
| `--sb-surface` | `#ffffff` | 展开/建议底色 |
| `--sb-ink` | `#1c2733` | 文字 |
| `--sb-muted` | `#68778a` | 次要文字 |
| `--sb-accent` | `#2563eb` | 强调/焦点 |
| `--sb-border` | `rgba(28,39,51,.16)` | 边框 |
| `--sb-radius` | `999px` | 胶囊圆角 |

源码：`SearchBloom.tsx`、`search-bloom.css`、`demo.tsx`、`embed.tsx`。依赖 react / react-dom ≥ 18，无其他运行时依赖。

## Design Review

- 本体独立可用：通过。组件只含胶囊、输入与建议列表，顶栏品牌与场景切换在 demo 外层；宿主传 suggestions 与回调即可。
- 视觉完整精致：通过。静止是一颗完整胶囊，展开宽度与建议浮现同步，首帧/过程/落点都成立。
- 设计自审：展开时搜索字样收起、输入框长出，眼睛不用换位置；建议逐条浮现给了「正在为你找」的节奏。最值得改善处是建议列表在窄屏右对齐后与胶囊左缘不对齐，已按右缘对齐处理避免溢出。
- 四道否决：全过（文档站/商城两套数据、顶栏+独立宿主双实例、公开 Props/事件零改码、core 独立实现）。
- 评分（试作免全量，自愿对照）：技术原分 94（交互28/动效24/布局19/可用性14/工程9），创新分 2（胶囊字样与输入框同体伸缩的细节），综合 91.3。
- 实测：构建通过；Playwright 详情/demo.html/独立宿主双实例/390/reduced-motion/调参逐字段，含键盘全流程与 Esc 焦点恢复。未验证：真实触屏手感、读屏播报顺序。
