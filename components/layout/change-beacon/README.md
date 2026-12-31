# 变更航标 / Change Beacon

`core` · 导航与布局。按文档的实际行号布置变更区间，新增置于基线上方、删除置于下方、修改跨越线；游标指向当前变更。宿主负责计算差异和滚动自己的文档，不在组件中伪造正文或业务结果。

## React

```tsx
import {ChangeBeacon} from './ChangeBeacon'
<ChangeBeacon length={80} marks={[{id:'intro',label:'调整摘要',kind:'edit',start:6,end:9},{id:'notes',label:'增加注释',kind:'add',start:66,end:72}]} onSelect={mark=>scrollToLine(mark.start)} />
```

## HTML

加载同一构建产物 `embed.css`（存在时）与 `embed.js`：

```html
<md-change-beacon id="diff" data-props='{"length":80,"marks":[{"id":"intro","label":"调整摘要","kind":"edit","start":6,"end":9},{"id":"notes","label":"增加注释","kind":"add","start":66,"end":72}]}'></md-change-beacon>
<script type="module" src="embed.js"></script>
<script>document.querySelector('#diff').addEventListener('change-beacon-select',e=>scrollToLine(e.detail.value.start));</script>
```

`scrollToLine` 是宿主自身导航函数。`marks` 为宿主提供的最多 400 个非重复 id 区间，行号从 1 开始；`length` 总行数，最小为 1；超界夹紧，空数据禁用，未知类别忽略。`label` 默认为文档变更，`unit` 默认为行。`selectedId` 受控；`defaultSelectedId` 不传取第一处，传 null 不选。`disabled` 默认为 false。`onSelect`/`change-beacon-select` 只在新选择时一次返回规范化 mark；仅查看已选位置不重复触发。键盘左右/上下、Home/End，按钮逐处跳转；同位置重叠标记通过序号逐处查看。

可通过 `--cb-ink`, `--cb-muted`, `--cb-line`, `--cb-paper`, `--cb-add`, `--cb-remove`, `--cb-edit`, `--cb-focus`, `--cb-radius` 换肤。样式局限本体。React 19、TypeScript；无其他组件依赖；HTML 通过同源打包包含运行时。普通 HTML 可在静态服务器访问。

## Design Review
版本基线 main `8d63065`，2026-12-31。作者自审：本体独立可用 PASS；视觉完整精致 PASS。独立内部视觉审核 PASS。

- Radar：按 Dot 池脚本实读 8 张。重点对照 2026-12-26-07（位置指向与信息标签分工：固定读数不遮挡准确标记）、2026-12-24-06（分隔线可承担可操作关系：将中轴转为真实位置导航）、2026-12-24-01（快速反向无需等待）。天气、字形、水波、长按、逐格翻牌未采用。独立查重 56 正式、24 试作；Spine Index 是章节体量与阅读进度，Anchor Scrub 为暂留曲线历史值，本作按真实差异区间区分类型及离散定位，宿主接收稳定标识与行号。
- 取舍：常规单色单轨原型与上下三种位置关系在同一 390 宽真实组件中对照（同数据、去掉分轨）。单轨无法一眼判断变更类型，保留分轨和颜色之外的位置/纹样信息；实际数据稀疏时仍有清晰定位。最初仅游标标明起点，截图看到范围选中不够直接，增加所选区间描边并全部复测。没有无关动画与调参；内容、颜色、圆角可通过公开 Props/CSS 变量替换。
- 实测：`npm run build` 正常，构建器报告既有 VectorPad legacy TS2305（非本作）；`node --test tests/catalog.test.mjs tests/radar.test.mjs` 23/23；完整 unit/smoke 6/6，browser 回归 2/2（81 注册、37 旧入口、明暗/复用相关回归）。Chromium 21 组（1440、390 × 明暗 × 列表、详情、独立 HTML、两个真实独立宿主；另 320px reduced-motion、极值、空与卸载）。指针点击真实标记/touch 模拟、上一/下一、Home/End、快速反向及结束落点；两种宿主分别以公开回调把变更行号实际写入文档/代码定位区域，长文案、不同数据、不同主题变量、同位置变更逐处选择、动态宽度及独立实例无横向溢出、控制台无错误。详情复制 React 与 HTML 片段分别独立运行，真实点击成功。窄屏浏览器触摸模拟而非真机，Safari、真实读屏未测。截图对照不等同用户研究。
- 四道否决题：PASS ×4；文档/配置文件异构数据、真实输出、双格式公开接口，独立设计与两库查重成立。技术分组原分（各项满分 10）：交互 10/10/10/8/10/10=29，动效 10/10/10/10/10=25，布局 10/10/10/10=20，可用性 10/8/10=14，工程 10/10=10；原分 98。密集相邻区间需要逐处按钮补充直接定位，36px 目标在窄屏仍可操作但未测真机，保守扣分。创新 2/5（分轨呈现差异类型及准确区间选择，属于成熟导航改进）；综合 95.1。

- 独审：同一 TSX SHA256 `78f624d288c4b08b1cb7c1fd4f2101a4fe735a906773f16525751d3237ea3b2f`、CSS `51343a5651e52881a5a2e2b19a4b61408b3269c203bda7a78d78493955c53945`。第一眼辨认变更数、三类与当前 3/6，按标记直接定位 2/5/6/1/3，首尾与方向键通过。独立 21 组（1440/390 明暗列表/详情/HTML、两类独立宿主，另 320 reduced 与外部更新）；另独立构造真实 100 行滚动宿主，React 与 HTML 公开回调实际滚到 80 行（scrollTop >1400），快速返回 3 行（scrollTop 44）。单轨对照类型关系丢失，保留分轨。窄屏清楚，同位置通过顺序导航，无阻塞问题。两项质量 PASS；最终 PASS。未测真机、Safari、真实读屏。
