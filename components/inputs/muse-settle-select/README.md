# 落定选择 Settle Select

轨道：**core** · 分类：inputs（按钮与输入）· 创作日 2026-12-28

表单下拉选择：面板从触发框下方落定展开，选项逐条浮现，高亮底色滑移跟随指针与键盘，选中项的对勾描绘出现；触发框同时显示选中项的辅助说明（如价格、时长含义），不用打开就知道选了什么、意味着什么。

## 落地场景

- 放进哪：订阅/套餐设置页的频率与方案选择、预订流程的时长/时段选择、后台筛选栏的导出格式与状态选择——一切「从固定清单里选一个」的表单位置。
- 谁用、多频繁：普通用户在设置与下单流程里每周几次；运营/客服在后台每天多次切换筛选与格式。
- 替代什么：原生 `<select>` 展开样式各平台不一致、选项里放不下辅助说明；自研下拉常缺键盘与首字定位。本件把说明放进选项与触发框，键盘全通（方向键、Home/End、PageUp/PageDown、首字定位、Esc 取消、Tab 收起），靠页面底部时自动向上翻，不被裁切。
- 为什么采用：零依赖、数据驱动（`options` 数组）、受控/非受控两用、combobox/listbox 语义完整，宿主改 3–5 个 CSS 变量即可换肤。

三个可直接上线的位置：① 订阅管理页配送频率；② 会议室/课程预订时长；③ 报表导出格式选择。

## 灵感与查重

独立构思，未使用 Motion Radar 抽象卡，未查阅任何原作演示或源码。定向调研仅做 API 与键盘契约校准：Animate UI 的 Select（https://animate-ui.com/docs/primitives/radix-ui/select ）与 Radix Select 的键盘模式（方向键/Home/End/首字定位/Esc）为成熟共识，本件独立编写，未复制其实现与视觉。两库查重（catalog 50 件 + trials 22 件，2026-12-28 最新 main）：库内此前没有下拉选择控件；与弹性页签（页签指示器滑移）、搜索展开试作（输入框展开+建议列表）、弹性标签（多选标签）的槽位与状态模型均不同，本件是单选表单字段、值可受控、面板可上翻。候选淘汰记录：数量步进器（inputs 已偏多、数字滚动与 Dot 斜切数字试作接近）、AI 流式文本（被动呈现、与逐行浮现接近），最终选本件补齐基础控件缺口，轨道轮换到 core（昨日为 original）。

配色理由：表单选择是需要信任感的冷静场景，主色用靛蓝配冷灰蓝底，选中态只用同一色相加深，不引入第二种情绪色。

## 用法

React（与 demo 不同的第二套业务数据：报表导出格式）：

```tsx
import { SettleSelect } from "./SettleSelect"

<SettleSelect
  label="导出格式"
  options={[
    { value: "pdf", label: "PDF 文档", hint: "适合分享与打印" },
    { value: "xlsx", label: "Excel 表格", hint: "适合二次分析" },
    { value: "csv", label: "CSV 数据", hint: "纯文本通用" },
    { value: "png", label: "PNG 图片", hint: "长表会被裁切", disabled: true },
  ]}
  value={format}
  onChange={setFormat}
/>
```

普通 HTML（运行时与样式由构建产出的 `embed.js` / `embed.css` 提供，无须安装依赖）：

```html
<link rel="stylesheet" href="./embed.css" />
<md-muse-settle-select
  data-props='{"label":"导出格式","defaultValue":"pdf","options":[{"value":"pdf","label":"PDF 文档","hint":"适合分享与打印"},{"value":"xlsx","label":"Excel 表格","hint":"适合二次分析"},{"value":"csv","label":"CSV 数据","hint":"纯文本通用"}]}'
></md-muse-settle-select>
<script defer src="./embed.js"></script>
```

HTML 端监听 `settle-select-change`（detail: `{ value, option }`）与 `settle-select-open`（detail: `{ open }`）；`data-props` / `setProps(next)` 原位更新，`replay()` 复位。显式传 `"options": []` 显示空状态；不传 `options` 时显示内置示例清单（供调参预览）。

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `options` | `{ value, label, hint?, disabled? }[]` | 必填 | 选项清单 |
| `value` / `defaultValue` | `string` | — | 受控 / 非受控选中值 |
| `onChange` | `(value, option) => void` | — | 选中变化回调 |
| `open` / `defaultOpen` / `onOpenChange` | `boolean` | `false` | 面板开合受控/非受控 |
| `placeholder` | `string` | `"请选择"` | 未选时文案 |
| `label` | `string` | — | 字段名（无障碍名称） |
| `disabled` | `boolean` | `false` | 整件禁用 |
| `tone` | `"indigo" \| "moss" \| "plum"` | `"indigo"` | 强调色（宿主变量优先） |
| `duration` | `number` | `240` | 面板展开时长 ms |
| `density` | `"comfortable" \| "compact"` | `"comfortable"` | 行高密度（紧凑隐藏说明行） |

交互：点击开合、点选确认、点外部取消；键盘 ↑/↓ 打开并移动、Home/End 首末、PageUp/PageDown 跳五项、Enter/空格确认、Esc 取消并恢复焦点、Tab 收起、首字定位（关闭时直接选中、打开时移动高亮，重复按键循环）。`role="combobox"` + `aria-expanded` + `aria-activedescendant`，选项 `role="option"` + `aria-selected`。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-select-surface` | `#fbfcfe` | 触发框底色 |
| `--md-select-panel` | `#ffffff` | 面板底色 |
| `--md-select-fg` | `#1d2333` | 主文字 |
| `--md-select-muted` | `#6d768c` | 说明文字 |
| `--md-select-border` | `#d6dbe8` | 边框 |
| `--md-select-accent` | `#3d4fc4` | 强调色（tone 可改） |
| `--md-select-radius` | `12px` | 圆角 |

HTML 端把变量写在自定义元素自身的 `style` 上即可，嵌入层会转发给组件根节点。源码：`SettleSelect.tsx`（组件，入口导入 `settle-select.css`）、`demo.tsx`（演示，两套数据：咖啡订阅配送频率 / 会议室预订时长）、`embed.tsx`（自定义元素）。依赖 react / react-dom ≥ 18，无其他运行时依赖。

## Design Review（2026-12-28，最新版 AGENTS.md 全量验收）

实测环境：云端 Chromium + Playwright（模拟指针/触控/减少动态效果，非真机）；仓库根目录 `npm ci`、`npm run build`（tsc + build.mjs）与 `npm run preview`。三处实测：① 独立宿主——普通 HTML 双实例（520px 主栏导出格式 + 240px 侧栏时区、深梅换肤变量）+ 空选项，事件与互不干扰实测；② 列表——`/muse/` 卡片内原位打开并点选；③ 详情与 HTML 演示——点击选择、禁用项不可选、键盘打开/移动/确认、Esc 取消不改值、关闭态首字定位、第二套数据（会议室时长）、深色、390px 触屏点选无横向溢出、reduced-motion 可用、调参预设逐一切换（换苔绿强调色实测变化且面板自动展开、利落预设行高 52→40px）、无控制台错误。自动化断言 30 项全过，另调参专项 3 项全过。

两项强制质量要求：① 本体独立可用——组件只含触发框与选项面板，示例数据只在 demo 与 embed 示例中，宿主决定布局与数据；② 视觉完整精致——去掉演示外壳后主体（当前值 + 说明 + 箭头 / 选项清单）层级清楚，高亮滑移与对勾描绘都服务于「选了什么」的表达。

四道否决题：① 内容可替换——配送频率/预订时长/导出格式/时区四套数据实测，结构不变，通过；② 两种宿主——独立 HTML 主栏 + 窄侧栏深色换肤实测，宿主与组件分工明确，通过；③ 只用公开接口——两例均只用 props/变量/事件，未改源码，通过；④ 轨道与查重——core，独立编写，打磨点为触发框带说明、高亮滑移、对勾描绘、靠底上翻与完整键盘契约，两库无同槽位作品，通过。

量化评分（20 项原始分，顺序同 AGENTS.md 表格）：

- 合理的交互 30：10,10,10,10,8,10 → 29（扣分：靠底上翻仅代码审查、未自动化实测）
- 动效流畅性与连续性 25：10,10,8,10,10 → 24（扣分：快速连点开合的打断接续未专项实测）
- 内容可读性与布局适配 20：10,10,8,10 → 19（扣分：超长标签靠截断策略、未做极端文案实测）
- 可用性与无障碍 15：10,10,10 → 15
- 工程质量与复用性 10：10,10 → 10
- 技术原分 97；创新分 2（触发框常驻辅助说明 + 高亮滑移与对勾描绘，特定状态下能感知好处）；综合总分 97 × 0.95 + 2 = **94.15** ≥ 90。

设计自审结论：通过。第一眼能认出是下拉选择，入口即触发框本身、无需教学；最值得保留的是触发框带说明——选完不用打开就知道代价。交互方式审核：单选固定清单用下拉而非平铺，省空间且符合表单习惯，键盘契约与平台一致，学习成本为零。已修复的问题：调参改动时面板不展开、变化不可见（demo 改为调参后自动展开）；首字定位在关闭态直接选中与原生 select 行为一致。未验证：真机触感、Safari/Firefox、靠底上翻的真机表现。

独立视觉评审（发布前）：初审「修完再过」三条——禁用选项与可选项同色（入场动画 fill 盖掉禁用透明度）、列表预览触发框孤悬、详情静止态演示卡下半空置。已逐条修复：禁用行取消入场动画 + opacity 0.55 + 主文案次级灰；列表预览加「配送频率」标签与下次配送/收货地址两行表单上下文、hint 缩为「点开选择。」；详情补只读表单行并收紧预留空白。复审确认禁用与静止态两条修好、调参即时可见、列表可原地体验，余 hint 距离一条为模板固定位置，补齐预览表单上下文后静止态成组，创作者截图自查确认。修复后自动化 30 项复跑全过。
