# 配色试印 · Palette Proof

手势与交互操作 / core / 2026-12-27 / 本地隔离试作。适用于 UI 主题、编辑器配色方案等需要试用而非即时保存的选择。试用时原配色像一张保留的校样收向左侧，另一张印样展开；换候选不等待展开完成，当前与试用始终有清晰标签。确认后试样成为当前，退出恢复原配色。点击色签、方向键选择，Esc 或放弃试用复原；应用按钮唯一正式确认入口。

## 接入
```tsx
import {PaletteProof} from "./PaletteProof"
const options=[
 {id:"linen",name:"麻布",background:"#F3EFE1",foreground:"#493D2C",accent:"#B06E35"},
 {id:"night",name:"夜幕",background:"#253341",foreground:"#F0F3FA",accent:"#80D1E5"}
]
<PaletteProof options={options} value={theme} onPreviewChange={setTemporaryTheme} onChange={setTheme}/>
```

```html
<link rel="stylesheet" href="./embed.css">
<md-palette-proof data-props='{"options":[{"id":"linen","name":"麻布","background":"#F3EFE1","foreground":"#493D2C","accent":"#B06E35"},{"id":"night","name":"夜幕","background":"#253341","foreground":"#F0F3FA","accent":"#80D1E5"}],"defaultValue":"linen"}'></md-palette-proof>
<script src="./embed.js"></script>
```

Props: options（数组，唯一非空 id、name、background/foreground/accent 为3或6位十六进制颜色）；value（可控选择）、defaultValue（默认第一项）、label（默认配色试印）、disabled（false）、className/style。无效颜色回退为安全默认值；重复 id 取首项；空表显示暂无候选配色。无效 ID 以第一项代替但不发正式选择。onPreviewChange(id|null) 只用于临时体验，取消时 null；onChange(id) 只用于正式确认，受控宿主应同步更新 value，拒绝时原选择保持。HTML 对应 palette-proof-preview 和 palette-proof-change，detail.value。普通属性更新可用 setProps(next,false) 或 data-props；卸载时释放预览。窗体失焦或文档隐藏时取消，组件内/外普通焦点切换不取消，使用户能体验宿主其他区域。减少动态效果仅保留静态正确状态。

公开 CSS 变量：--pp-shell (#f8f6ef)、--pp-text (#222822)、--pp-border (#d8d7ce)、--pp-round (18px)、--pp-action (#242d27)、--pp-action-text (#fffdf6)、--pp-preview-outline (#9b5e32)、--pp-muted (#62675e)。React 19.3.1、React DOM 19.3.1、TypeScript，CSS 原生过渡，未新增依赖。npm run build 之后 dist/trials/palette-proof/index.html 和 demo.html 可本地查看。

## Design Review · V2 · 2026-12-27 · 本地隔离试作验收通过

- **范围与查重**：工作区 HEAD fa01397b9214872985fee6ec3a61c0275336dfab，读取本地 AGENTS.md（SHA256 DEB1BB56555E051845A09B438CD038D09FEEDCA619CF547907D68F6CD3F66D1A）、DOT.md（FC0A021EA9C83C2041D39D8BF9DDAB004057310B7C5700343A652BDB623155C9）。核对 37 件正式作品和 28 项既有试作。连座丝带是座位预览与锁定，牵引分流是手势决策预览，扇形卡组是择卡；本控件面向实际配色 token 的保留、对照、实时试用与独立正式选择，差异在双状态和对照校样。独立构思，无 Radar、外部案例或外部素材。未查工作区之外未登记的选题。
- **原型与交互取舍**：先用内存状态机原型演练 A→B→C→B→取消、应用后重复确认、点回当前项，确认只产生一次正式确认。选择点击色签而非 hover 自动预览：触屏一致，能让用户在宿主中继续试用而不误切换。键盘方向键直接探索，Esc 取消，应用唯一正式请求。当前校样固定保留而试用校样展开，实线勾选与虚线试用标识不依赖单一颜色。普通焦点切换保留试用，以便操作宿主；窗口失焦、隐藏、外部更新、禁用、候选无效或卸载均清除试用。
- **技术参考**：方向确定后按问题查阅 references/README.md、motion/interrupt.md 第1–2节的呈现值/业务值及过期任务、testing/interruption-test.md 第2、4、5、6、7节的过程采样、状态事件及生命周期索引/相关段落；另查 INTERACTION.md。选用浏览器 CSS 网格原生过渡，不自造动画队列；实际选择、试用、画面开合职责分离，动画结束不触发提交。按照参考测试思路，从真实中间画面再发新手势；没有照搬公式、参数或视觉方案。
- **设计自审与返工**：V1 试用时两侧 Aa 字号不同，比较易混入字体大小因素；颜色渐变在明暗反向配色之间会临时形成非候选色，闭合过程还可能保留试用字样。V2 改为两侧同一字号与实际 token 色（即刻切换，只有校样边界连续滑动）；当试用取消或确认时，立刻清掉右侧语义内容，边界自然收回。再看裸组件和实际详情，当前标识稳定、两张校样区别清楚，少量操作即可试用和应用；不需要额外拖动或 hover。V2 复测所有原条件通过。缩窄 240px 后仍可完成操作。当前设计强调印样准确而非炫技。
- **本体独立可用：PASS**。本体仅包含实际三色校样、候选色签和确认/放弃。宿主独立渲染主题内容与 CTA，使用两种公开事件同步真实主题，取消跟随原选择；受控拒绝时不假称新方案已生效。同页独立紧凑设置栏（240px，第二组 linen/night，两色签，不同外壳 CSS 变量）不依赖宿主内容，第一实例卸载时第二实例仍可应用。两种接入均使用公开接口。
- **视觉完整精致：PASS**。桌面与移动宽度、浅深宿主主题中保留纸样边缘、同字号文字、强调色圆形和三段颜色指示；色彩本身是实测 token，不是任意装饰。已选与试用有明确文字、勾选及虚线；选中时对照校样占约39/61%，取消后回复完整单张。从 54 帧（React 实际详情）和 72 帧（HTML 实际演示）采样中验证六次新输入、闭合中重新开启、正式应用中止旧动作，未出现超出本轮设定的帧位移判据或错误颜色、旧试用标识。采样观察到的关闭再开启分别在右侧仍占约9.3%及48.3%时发生；最终仅正式选择 iris，根节点保持不变。首次固定毫秒触发受长帧影响跳过待测中间状态，调整为状态驱动触发才获得有效证据；不是作品的已确认纰漏。
- **实测**：Windows 无头 Edge/Playwright，1440×930、390×930 触屏模拟，浅/深色，独立 React/普通 HTML 8组及实际隔离详情/HTML 8组共16组；真实独立页面接入两种实际使用片段。验收覆盖连续试选及同任务 A→B→C→原选择、应用期间立即确认/重复触发、受控拒绝、外部切换、禁用、失焦、键盘及轻触、活动试用中切换减少动态效果、模拟文档隐藏、空数据、重复 id、无效颜色、数据移除、长中英文、动态缩窄、双实例及卸载，确认事件仅按正式应用发出，取消不发送正式请求。视觉效果采样和真正鼠标/模拟触屏动作分开；没有真机、读屏器或实际系统隐藏验证。截图保存于 node_modules/.review/palette-proof（忽略目录）。复现：node trials/palette-proof/verify.cjs、node trials/palette-proof/evidence.cjs，先本地构建。
- **构建**：npm run build 通过，项目型别检查225文件；现存 VectorPad/PleatPane 严格类型提示及 Save Pulse 步进警告未触及。现有正式目录保持37件，本地试作新增一项至29件。正式评分与发布独审不适用本次隔离试作；不转正、不提交、不发布，不修改公共源码及自动化。
- **版本**：PaletteProof.tsx SHA256 19528DE560EEA545A05F428CB09E95D88F7B6F086DE069D2D4632C9FB3A60F79；palette-proof.css SHA256 973B1CC0D3B2985C98C930A2394246BA00318CCB4A072F1C836C17639BE9ADA4。

## Design Review · 2026-12-27 正式补收录

原作者 Dot，轨道 `core`。基线为本地试作原件，保留创作日 2026-12-27。新入口 [正式详情](https://kanice888-max.github.io/motion-daily/palette-proof/)，旧试作地址继续可用。源码仍在 `trials/palette-proof/`。

**本体独立可用与视觉完整精致均通过。** 换色时保留左侧正式校样，右侧虚框标出候选。连续试选后按 Esc 回到原样，应用才产生正式结果。

复查关闭中再次开启及确认，按画面中间状态触发。受控拒绝和卸载仍沿用原验收用例。 Dot 独立视觉审核 **PASS**。复查 1280px 与 375px 明暗主题、两种裸接入、列表、详情和 HTML 演示。

本次四道否决题均通过。① 可更换内容或配置，示例差异见接入记录。② 最小接入和不同布局的宿主沿用上文实测，补测独立复制。③ 两种接入保留公开接口，无须携带站点调参面板。④ 保留原轨道、独立实现与查重记录，已核对本次两库条目。

验证沿用前文原型及宿主记录。Windows 无头 Edge，1440px 与 390px 明暗列表，鼠标、键盘和模拟触屏。运行 `npm run build` 后使用装有 Playwright 的环境执行 `node tests/approved-promotions.cjs`，检查正式卡片、详情、HTML 演示、独立片段和兼容路径。正式与旧路径的嵌入脚本及样式逐字节一致。本地构建的 `embed.js` SHA-256 前缀为 `067288782ea5`。未做真机或真实读屏器测试。

| 维度 | 按 AGENTS.md 顺序列出的原始分 | 得分 |
| --- | --- | ---: |
| 交互或纯视觉表现 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 运动连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 布局与可读性 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程与复用 | 10 / 10 | 10 |

技术原分 100，创新 3/5，综合 **98.00/100**。创新依据见上文的操作及画面取舍。评分只涵盖本轮验收范围。
