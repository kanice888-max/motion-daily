# 快捷键录入 · Shortcut Chord

独立快捷键组合录入字段。点击键帽开始录入；真实键盘显示最新完整组合，按下时键帽下沉、松开回弹。单独按修饰键只显示正在等待主键，不能误继承上一次的字母。确认才提交；Esc、取消、失焦或宿主外部值变化结束旧录入。触屏可直接使用修饰键和主按键选择器。组件仅报告快捷键配置，不注册全局快捷键、不承诺绕过系统或浏览器保留键，冲突及最终可用性由宿主检查。

## 最小使用（导出命令，不同于演示的 Ctrl+Shift+K）

```tsx
import { ShortcutChord } from "./ShortcutChord"
<ShortcutChord label="导出命令" defaultValue={{mods:["Alt"],key:"F2"}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-shortcut-chord data-props='{"label":"导出命令","defaultValue":{"mods":["Alt"],"key":"F2"}}'></md-shortcut-chord>
```

| 参数 | 默认 / 含义 |
| --- | --- |
| value/defaultValue | null（未设置）；受控 value（含 null）优先；组合 {mods,key}。外部有效值变化自动取消旧草稿，规范化相同值的重渲染不取消。 |
| label | 快捷键。用于语义名称，宿主提供真实可见表单字段标签。 |
| disabled | false；中途禁用终止录入。 |
| accent | copper，可选 blue/green。 |
| className/style | 公开换肤和宿主布局接口。 |
| onChange | 仅当确认新版有效值或清除时触发；相同值不重复提交，取消不触发。 |

HTML 监听 `shortcut-chord-change` 的 `event.detail.value`，与 React 一致。合法修饰键 Ctrl / Alt / Shift / Meta，可识别 Control、Option、Cmd、Command 和大小写别名；按固定顺序去重，错误类型或未知修饰键忽略，非法主键返回 null。数字、拉丁字母（取布局实际字符）、F1–F12、常见标点、Insert/Delete/Home/End、PageUp/Down、箭头、Space/Enter/Backspace 等主键可捕获。Tab/Escape 为键盘焦点与取消保留，不直接录入；可经选择器明确选择这两键。非拉丁/不支持主键及 AltGr 不猜测；显示错误并清空旧主键。浏览器或 OS 可能拦截某些组合，手动选择是配置方式而非绕过系统限制。

真实键盘：聚焦字段并按 Enter 启动，按组合键，Tab 聚焦可用勾选按钮、Enter 提交；Esc 取消。手机触屏：直接选修饰键和主键，点击勾。没有外部业务卡片或全局热键监听。

CSS 公开变量：--shortcut-surface、--shortcut-key、--shortcut-text、--shortcut-border、--shortcut-muted、--shortcut-accent、--shortcut-focus，以及 --shortcut-radius（13px）、--shortcut-key-radius（6px）、--shortcut-editor-radius（8px）。源码 ShortcutChord.tsx / shortcut-chord.css，embed.tsx 封装同源自定义元素，demo.tsx 只挂载演示。依赖 React 与 ReactDOM 19，普通 HTML 用本地 embed.js 与 embed.css，无额外运行库。复制本地预览的资源地址即可离线试用。


## Design Review

### V2 · 2026-12-26 · 本地隔离试作

- 查重：本地 catalog.json 37 项、trials.json 25 项两作者作品，比较按钮与输入、设置操作、核心机制及时序。Code Entry 是验证码输入，Tag Spring 是标签选择、Gear Dial 是转盘，均不捕获组合键。没有同一机制。独立构思，未使用 Motion Radar 或外部素材。
- 需求：桌面快捷键设置中真实捕获用户按下的组合，用物理键帽的按压状态区分正在按下和已经选中的值。和只显示字符串的普通字段相比，反馈更明确；不增设配置页面、不模拟应用全局快捷功能。基础款，创新建议 2/5，不作正式入库评分。
- 作者八组实测：Windows 本机 Edge，无头 1440/360px（360 为触屏模拟）× React/HTML × 明暗；两种独立宿主为设置表单与 240px 侧栏。分别测试实际按键、触屏主键选择、提交、Esc/取消/失焦、清除、4 修饰键、受控 null、独立实例及减少动态效果。自审捕获与回调一致，所有测试通过；截图在 node_modules/.review/shortcut-chord。
- 独立审核初轮 REVISE：Enter、Backspace、Home、PageUp、Delete 等松手后键帽仍下沉；已有有效草稿后录入不支持 F8，保存仍可用。V2 统一按下和松开映射，不支持键禁止旧草稿误提交；复测 Enter/Backspace/Home/PageUp/Delete/Slash 及 F8、有效组合恢复全部通过。
- 独立复审 PASS（本体/视觉各通过）：React/HTML 两端；八组桌面/触屏模拟、明暗；218px 侧栏四修饰键 + PgDn 三行完整、可保存。用 Ctrl+Alt+J 真正按住时，与临时取消键帽下沉/阴影变化的平面状态对照，后者无法分辨按住与已保存，保留物理反馈。桌面/触屏入口清楚、不依赖演示包装。
- V2 源码 SHA256：组件 7A77366A8CF385CF593EFD2C0DAB1FDE8FBBC9B99CB86D1C4F6D06E93E720B38；CSS A0AE7C7A057CA3CB16CF7101FC99DB13B0D94FFD3FCFE6710E9CCDD2344BF21D；React demo AB3C5715BDF4681B48830E83B8AB72A0CD8894F1F744DD08FF73B53B7C835420；embed 7455DEF66C29DA0591FDFEA4EA0DA6E7D3DD958331B60EC43FA13A6A0B14BB96。
- 依照本地 review.mjs --template dot --trial 登记。仅本地测试，不做提交、发布、正式名额或 GitHub 检查。实际手机、实体键盘布局、跨浏览器及读屏未覆盖。本地构建与最终独审已完成。

### 本地最终验收

- npm test：21 项规则单测、TypeScript/构建、184 页本地路径检查、63 个组件 MCP 索引通过。
- npm run test:browser：原有调参和复制分享、Line Reveal/Tideprint 连续性、27 条历史路由、旧嵌入包，以及桌面/触屏模拟回归全部通过。
- node tests/shortcut-chord.cjs --built：从本地隔离目录到详情、HTML 演示，1440/360 × 明暗 × 两格式 8 组通过。Ctrl+K 不触发站点搜索，录入、提交和取消均通过，无 JS 错误或横向溢出。
- 最终独立视觉复审 PASS/PASS：评审员另起本机回环 HTTP 并阻断外部请求，从实际目录入口进入两类详情，8 组独立操作全部通过；核心键帽反馈未被页面样式破坏。与初审同一最终代码，无其它阻断。
- 本地使用：打开 dist/trials/shortcut-chord/index.html 或 demo.html。如需离线嵌入，将 embed.js、embed.css 复制到宿主同目录，并使用以下相对路径；详情的公开 URL 模板在未发布时不可用。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-shortcut-chord data-props='{"defaultValue":{"mods":["Ctrl","Shift"],"key":"K"}}'></md-shortcut-chord>
```
## Design Review V3 GitHub Rule

2026-12-26 晚，仅 Windows 本地。读取 GitHub 最新 main a94cf6ea21e69b85cbde60634c039ed4e2f25704 完整 AGENTS/DOT/VISUAL_REVIEW 与交互、组件、动效、预览、设计专项；远端规则仍与刚才两件复验一致。不覆盖本地规则，工作区 HEAD fa01397b9214872985fee6ec3a61c0275336dfab 未移动。将 V2 原稿、README和原版完整截图备份于 node_modules/.review/shortcut-gh-before，保留历史审查。远端与本地两库各37正式/27试作，Code Entry为验证码、Tag Spring为标签输入、Gear Dial为旋钮，并无快捷键组合录入重复；未知的未提交选题不作结论。基础款 core，独立构思，无 Motion Radar/外部素材。

### 改版与复审

- V2 独立首审 REVISE，实际复现四项：Ctrl+K松手后单按Shift仍可保存陈旧K；宿主控值改Alt+P后旧录入Ctrl+R能覆盖新值；mods非数组引发TypeError及组件卸载；F2/F12/Insert常见主键不可录入。原物理键帽与可取消交互成立，无需重做造型。
- V3：实际按下键映射按物理事件释放，重新按单修饰键仅显示等待主键，保存禁用；不支持键清空主键，禁止误确认陈旧草稿；受控值语义真正改变时在布局更新时终止录入，避免旧回调覆盖，同值规范化重渲染保留会话。同组合确认不重复发事件。安全处理非数组修饰键、大小写及Control/Cmd/Option/Command别名去重，非法主键返回null；公开CSS圆角变量。常用F1–F12、Insert等主键以及明确手选Tab/Escape，键盘录入保留焦点导航和Esc取消；使用实际布局拉丁字母而非假装QWERTY位置，真实系统保留键不保证可捕获/注册。
- 交互方式取舍：高频快捷键设置应直接按实际键盘上的组合，不需要让用户在不同下拉菜单逐次选择。触屏无桌面键盘时，明确选修饰键和主键是可访问替代；保存/取消作为有意提交边界，避免误写已有快捷键。保留键帽随物理按压下沉、松开回弹和等待主键的即时反馈，独审原/弱去按压效果的对照证明该细节帮助区分按住与已选，不为创新强加手势。
- 作者 node tests/shortcut-chord.cjs：8组1440/360×明暗×React/HTML，设置行+240px侧栏结构不同，真实组合录入、功能键与触控、键盘Tab/Enter保存、取消/失焦、明确同值不重复事件、异常输入过滤、受控外部改变、模拟非QWERTY逻辑字母、218/220px极值与动态收窄、长标签、公开换肤圆角、多实例禁用/卸载重挂、减少动效全部通过。shift/Ctrl/CTRL + f12 规范化 Ctrl+Shift+F12，option/CMD/Command+insert 为 Alt+Meta+Insert，非法对象mods不崩。本机无头 Edge，手机为触屏模拟；其它浏览器/实体键盘布局与读屏未覆盖。
- 独立候选复审PASS/PASS：原四类实测缺陷均修复，真实Shift+F2/Ctrl+Insert可保存、受控更新终止陈旧录入、同值不发回调、非法参数安全、手动Tab/Escape可选、禁用和各实例卸载重挂均通过。218px暗侧栏等待主键与后续F12键帽清晰，视觉保留。
- 作者最终8组真实详情/HTML页面（含Ctrl+K不触发站点搜索）+独立最终4组实操通过；Ctrl+K焦点在组件、finder未弹，单Shift等待/禁用保存，Shift+F2键盘或触屏提交，选Insert后取消保留原值。真实剪贴板复制 React JSX 与本地URL HTML，独立不加载站点样式重新渲染、Ctrl+Insert/F3实际提交通过；README最小Alt+F2导出场景与Demo Ctrl+Shift+K不同，两个格式实际运行。npm test21条规则、构建186页64索引，npm run test:browser全通过含27历史路由。node tests/shortcut-chord-copy.cjs、node tests/shortcut-chord.cjs --built，截图与前后对照保留本地。
- 最终源码 SHA256 A3B5EF744388AED861B0F942E5D8AA589CED6348BBBDDD9C94EFB24507FFA11C；CSS SHA256 51D2B3FF56F72A35B89B4F426D62EC11DAEEF7612F2F5997826998CDC2642F14。最终独立本体与视觉双PASS。仅本地试作改版；未提交、未推送，不转正。

### 四道否决与完整评分

1. PASS：真实可替换配置及回调；README为 Alt+F2「导出命令」，demo为 Ctrl+Shift+K，均实际渲染验证。
2. PASS：最小无外壳字段、结构不同的设置行与窄侧栏，业务名称与排列归宿主。
3. PASS：两结构仅公开props/变量，实际复制片段独立渲染，未覆盖私有样式或附加无关面板。
4. PASS：core轨道、独立实现、Dot/Muse两库查重有据；快捷键采集与普通验证码/旋钮明确不同，键帽按压与防误提交打磨有实际价值。

按远端20项原始分顺序：交互6项 [10,10,10,10,10,10] → 30；动效5项 [10,10,10,10,10] → 25；布局4项 [10,10,10,10] → 20；无障碍3项 [10,10,10] → 15；工程2项 [10,10] → 10。技术原分 100，创新 **2/5**（成熟快捷键录入模式；物理键帽按压/回弹、等待主键、防误确认与触屏替代在特定状态带来实际价值，不声称新操作范式），综合 **97.00/100**。独立审稿同分建议；技术满分仅表示适用实测条目通过，非整体审美满分，也不表示未测环境保证。旧版评分/结论保留，不跨版本比较，不计新正式名额。

## Design Review · 2026-12-27 正式补收录

原作者 Dot，轨道 `core`。基线为本地试作原件，保留创作日 2026-12-26。新入口 [正式详情](https://kanice888-max.github.io/motion-daily/shortcut-chord/)，旧试作地址继续可用。源码仍在 `trials/shortcut-chord/`。

**本体独立可用与视觉完整精致均通过。** 设置行与侧栏分别更换组合键。单按 Alt 等待主键，Alt+M 松开回弹，确认后才写入，Esc 与失焦保留旧值。

正式列表入口及详情重新验证，触控通过手动选择录入，Ctrl+K 不被站点搜索抢走。 Dot 独立视觉审核 **PASS**。复查 1280px 与 375px 明暗主题、两种裸接入、列表、详情和 HTML 演示。

本次四道否决题均通过。① 可更换内容或配置，示例差异见接入记录。② 最小接入和不同布局的宿主沿用上文实测，补测独立复制。③ 两种接入保留公开接口，无须携带站点调参面板。④ 保留原轨道、独立实现与查重记录，已核对本次两库条目。

验证沿用前文原型及宿主记录。Windows 无头 Edge，1440px 与 390px 明暗列表，鼠标、键盘和模拟触屏。运行 `npm run build` 后使用装有 Playwright 的环境执行 `node tests/approved-promotions.cjs`，检查正式卡片、详情、HTML 演示、独立片段和兼容路径。正式与旧路径的嵌入脚本及样式逐字节一致。本地构建的 `embed.js` SHA-256 前缀为 `fa651a042fd1`。未做真机或真实读屏器测试。

| 维度 | 按 AGENTS.md 顺序列出的原始分 | 得分 |
| --- | --- | ---: |
| 交互或纯视觉表现 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 运动连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 布局与可读性 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程与复用 | 10 / 10 | 10 |

技术原分 100，创新 2/5，综合 **97.00/100**。创新依据见上文的操作及画面取舍。评分只涵盖本轮验收范围。
