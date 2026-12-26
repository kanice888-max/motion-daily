# 弹性页签 Elastic Tabs

轨道：`core` · 分类：`layout` · 创作日：2026-12-26

设置页、商品详情、课程页里每天都要点的页签。切换时指示器不硬跳：朝目标方向的那条边先出发、拖尾边随后跟上，胶囊（或下划线）先拉伸再收拢落稳；面板按切换方向滑入，容器高度平滑过渡，下方内容不跳版。

## 落地四问

1. **放进哪**：SaaS 工作区设置（概览/成员/账单）、电商商品详情（详情/规格/评价）、课程详情（介绍/大纲/评价）。
2. **谁用、频率**：所有用户、每次进设置或详情页都要切，是最高频的导航控件之一。
3. **替代什么**：替代无过渡的硬切页签和等速平移的指示器——拉伸让眼睛能追踪「从哪到哪」，方向感比平移更明确；面板高度过渡消除切换时的页面跳动。
4. **为什么采用**：零学习成本（就是页签），受控/非受控、键盘 roving tabindex、徽标、禁用、胶囊/下划线两种形态齐全，换肤只改 CSS 变量。

## 候选与筛选（独立构思，未参考 Motion Radar 卡片）

- **弹性页签（core·layout，选定）**：Muse 库缺 layout 高频基础款（已有 Step Rail 是步骤条、Seat Ribbon 是选座）；机制与 Dot 的 Hinge Nav（折页导航）、Route Fork（分岔选项）不同——本体是标准 tablist + 拉伸指示器。
- 滚动数字（core·type）：与试作 Countercut（斜切数字）机制撞脸，淘汰。
- 可展开卡片（core·cards）：与 Margin Note、Tuck Card、Fan Deck 试作同槽位拥挤，淘汰。

两库查重：catalog 35 件 + trials 17 件（2026-12-26 最新 main 355de7a）无页签/tablist 作品；中英文名「弹性页签 / Elastic Tabs」无重复。

## 用法

React（与 demo 不同的第二套业务数据：课程页）：

```tsx
import { ElasticTabs } from "./ElasticTabs"

<ElasticTabs
  label="课程"
  variant="underline"
  tone="pine"
  items={[
    { id: "intro", label: "课程介绍", content: <p>共 24 节，含项目实战与答疑。</p> },
    { id: "outline", label: "大纲", badge: 24, content: <p>第 1 章 基础 · 第 2 章 进阶</p> },
    { id: "reviews", label: "学员评价", badge: 128, content: <p>4.9 分，128 条评价。</p> },
  ]}
  onChange={(id, index) => track(id, index)}
/>
```

普通 HTML：

```html
<md-muse-elastic-tabs data-props='{"label":"订单","items":[
  {"id":"all","label":"全部订单","badge":9,"content":"最近 30 天共 9 笔订单。"},
  {"id":"ship","label":"待发货","badge":2,"content":"2 笔订单等待发货。"}
]}'></md-muse-elastic-tabs>
<script>
  document.querySelector("md-muse-elastic-tabs")
    .addEventListener("elastic-tabs-change", e => console.log(e.detail.value, e.detail.index))
</script>
```

宿主也可以只用页签条、自己渲染面板：items 不传 `content` 即不渲染面板区。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `ElasticTabItem[]` | 必填 | `{ id, label, badge?, disabled?, content? }` |
| `value` | `string` | — | 受控当前页签 id |
| `defaultValue` | `string` | 首个可用项 | 非受控初始值 |
| `onChange` | `(id, index) => void` | — | 切换回调；HTML 端为 `elastic-tabs-change` 事件 |
| `variant` | `"pill" \| "underline"` | `"pill"` | 胶囊 / 下划线 |
| `tone` | `"clay" \| "pine" \| "ink"` | `"clay"` | 强调色；宿主 CSS 变量优先 |
| `duration` | `number` | `340` | 指示器行程 ms |
| `label` | `string` | — | tablist 无障碍名称 |
| `className` / `style` | — | — | 透传到根元素（换肤变量放这里） |

键盘：←/→ 切换并移动焦点（跳过禁用、首尾循环），Home/End 到首/末。`prefers-reduced-motion` 时指示器与面板即时切换。

## scoped CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-tabs-surface` | `#fffdf8` | 表面色（宿主对齐用） |
| `--md-tabs-track` | `#efe9db` | 胶囊轨道底 |
| `--md-tabs-fg` | `#2b2620` | 主文字 |
| `--md-tabs-muted` | `#7a7263` | 未选页签文字 |
| `--md-tabs-border` | `#e0d7c3` | 下划线轨道线 / 徽标底 |
| `--md-tabs-accent` | `#c8502e` | 指示器与选中强调 |
| `--md-tabs-on-accent` | `#fff8f2` | 指示器上文字 |
| `--md-tabs-radius` | `14px` | 胶囊圆角（可设 `999px`） |

覆盖 `--md-tabs-track / --md-tabs-fg / --md-tabs-muted / --md-tabs-accent / --md-tabs-on-accent` 五个即可适配深色品牌主题（已实测）。

## Design Review

状态：**验收通过**（2026-12-26 并入仓库补三处验收）。

实测环境：仓库外隔离 harness（esbuild 打包同一份组件源码 + Playwright Chromium），桌面 900px 与 390px、浅/深色、reduced-motion。自动化 21/21 通过：点击切换、指示器与选中页签对齐（误差 <2px）、←/→/Home/End 与焦点跟随、禁用跳过与循环、快速连点落点、第二套业务数据（商品详情）、深色变量、调参 variant/tone 即时生效、duration 改动自动前进页签可见、390px 无横向溢出、reduced-motion 即时切换、独立宿主受控状态与品牌换肤双实例互不干扰、HTML 嵌入面板与 `elastic-tabs-change` 事件、无控制台错误。TypeScript 类型检查通过。

两项强制质量要求：①本体独立——去掉演示包装后只是页签条 + 可选面板，宿主决定外框/背景/文案；两种结构（设置页卡片、课程页下划线、深色品牌区）均只用公开接口接入。②视觉简洁——单强调色胶囊 + 中性轨道，无堆叠效果；徽标底色首版与轨道同色看不出胶囊形，已改为 border 色并复测。

四道否决题：①内容可替换——工作区设置/商品详情/课程/订单四套数据均成立；②两种真实布局——设置卡片（胶囊）与课程页（下划线）+ 深色品牌区实测；③零改码接入——只用 items/value/onChange 与 CSS 变量；④轨道校验——core，成熟 tablist 模式独立编写，拉伸指示器与高度过渡为细节打磨。均通过（隔离环境证据）。

量化评分（正式入库全量，2026-12-26 仓库环境补测）：仓库 `npm run build` 通过；三处验收——独立宿主（隔离 harness 双实例/换肤/事件）、作品库列表预览（本体可点切换）、详情页与 HTML 演示（demo.html 页签渲染与切换、390px 无溢出、无控制台错误）自动化 11/11。补测发现模板调参覆盖 data-props 后 items 丢失、demo 页空渲染，已给 embed 加无 items 时的兜底数据并复测通过。
- 合理的交互 10 / 10 / 10 / 8 / 10 / 10，得 29 分（空 items 仅靠兜底，扣极值项）。
- 动效流畅性 10 / 10 / 10 / 8 / 10，得 24 分（中途反向指示器重算行程，轻微顿感）。
- 内容可读性与布局 10 / 10 / 8 / 10，得 19 分（长标签窄容器靠截断）。
- 可用性与无障碍 10 / 8 / 10，得 14 分（真实触屏未验证，模拟点按通过）。
- 工程质量 10 / 8，得 9 分（embed 兜底数据为演示默认，宿主传 items 时不启用）。
总分 **95**，四道否决全过，两项强制质量要求通过。

独立视觉评审：初审「修完再过」——中途帧标签/徽标被指示器吞掉、深色下划线太弱、演示顶部胶囊按钮抢焦点、禁用态太淡；已逐项修改（行程中标签保持深色落稳翻白、下划线贴底 3px 且深色提亮强调色、演示切换降级为小号文字按钮、禁用透明度 .52）并复测 21/21，复审**通过**。列表预览并入后实测可直接点切换。
