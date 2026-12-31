# 流向织桥 · Flow Weave

**用途**　两列来源与去向之间的定量分流分析。看见各来源如何分到多个去向，以及一个去向由哪些来源组成。点击左侧节点、右侧节点或中间流带，保留匹配的路径与数量，向宿主返回可实际用于过滤明细的记录。再次点击相同对象或「全部」清除选择。交叉、极细的流带可在「精确路径明细」中逐条选择。流带两端按同一比例计算宽度，未匹配路径淡出但不重新布局，帮助保留对照。它不是因果关系图或多层桑基编辑器，不推断未提供的流量。

**轨道** core。面向订单渠道/转化状态、调拨物流、预算来源/项目去向等同单位的二维流量分析。

## React

与默认演示不同的仓储调拨数据。回调中返回原始流 ID、端点 ID 及数量，宿主实际据此过滤单据；业务状态与外部布局由宿主负责。

```tsx
import { FlowWeave, type FlowResult, type FlowSelection } from './FlowWeave'
import { useState } from 'react'

const sources = [
  {id:'north',label:'北区仓'},
  {id:'south',label:'南区仓'}
]
const targets = [
  {id:'retail',label:'城市门店'},
  {id:'hub',label:'周转仓'}
]
const links = [
  {id:'TR-01',source:'north',target:'retail',value:125},
  {id:'TR-02',source:'north',target:'hub',value:5},
  {id:'TR-03',source:'south',target:'retail',value:370}
]

export function TransferAnalysis() {
  const [selection,setSelection] = useState<FlowSelection>(null)
  const [picked,setPicked] = useState<FlowResult|null>(null)
  const rows = picked?.links ?? links
  return <section>
    <FlowWeave sources={sources} targets={targets} links={links}
      label="跨区调拨" sourceLabel="发货仓" targetLabel="目的地" unit="箱"
      value={selection}
      onSelect={result => {setSelection(result.selection);setPicked(result)}} />
    <h2>待核对调拨记录</h2>
    <ul>{rows.map(row => <li key={row.id}>{row.id} · {row.value} 箱</li>)}</ul>
  </section>
}
```

## HTML

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/change-beacon/embed.css">
<md-flow-weave data-props='{"label":"跨区调拨","sourceLabel":"发货仓","targetLabel":"目的地","unit":"箱","sources":[{"id":"north","label":"北区仓"},{"id":"south","label":"南区仓"}],"targets":[{"id":"retail","label":"城市门店"},{"id":"hub","label":"周转仓"}],"links":[{"id":"TR-01","source":"north","target":"retail","value":125},{"id":"TR-02","source":"north","target":"hub","value":5},{"id":"TR-03","source":"south","target":"retail","value":370}]}'></md-flow-weave>
<ul id="transfer-records"></ul>
<script src="https://kanice888-max.github.io/motion-daily/change-beacon/embed.js"></script>
<script>
  const weave = document.querySelector('md-flow-weave');
  const result = document.querySelector('#transfer-records');
  function render(records) {
    result.replaceChildren(...records.map(record => {
      const row = document.createElement('li');
      row.textContent = record.id + ' · ' + record.value + ' 箱';
      return row;
    }));
  }
  render(weave.props.links);
  weave.addEventListener('flow-select', event => render(event.detail.value.links));
</script>
```

通过 `setProps({...weave.props, value: {kind:'source',id:'north'}})` 可更新外部选择；传 `null` 清除；若不传 `value` 则内部管理。外部更新不伪造用户事件。

## 接口

| 属性 | 含义 |
| --- | --- |
| sources, targets | 必填，数组 `{id,label}`，每列 1–5 个不同 ID 的节点；顺序决定上下位置。无有效流显示空状态。 |
| links | 必填，数组 `{id,source,target,value}`，ID 唯一、端点必须存在、value 需有限正数同单位。忽略不合法/重复 ID；最多支持 30 条有效流。相同端点的不同 ID 保留为独立记录。若端点名称与展示数量相同导致两条记录外观相同，精确路径明细和选中结果额外显示稳定记录 ID，SVG 路径和明细按钮的可访问名称也含 ID；平常不同路径不增加 ID 文案。 |
| label | 可访问名称和界面标题，默认「流向织桥」。 |
| sourceLabel, targetLabel | 两列标题，默认「来源」「去向」。 |
| unit | 同一数据单位，默认「笔」。 |
| value | 受控选择 `{kind:"source"|"target"|"link",id:string}` 或 null；缺失目标归为全选。 |
| defaultValue | 非受控初始选择，默认 null（全部路径）；数据更新后无效的本地选择清除。 |
| disabled | 默认 false；禁用选择、清除、具体路径等交互，但仍可查看明细。 |
| onSelect | 用户改变选择时一次触发，`{selection,links,total}`；links 为匹配输入记录的独立复制，total 为匹配数量之和。点击相同选项清除选择。无实际改变不触发，外部配置更新不触发。 |
| className, style | 宿主补充样式，CSS 变量换肤。 |

HTML 所有属性使用 `data-props` 或 `props` / `setProps`，事件名为 `flow-select`，内容在 `event.detail.value`。数值用本地格式化展示，极小/超大数以科学计数；计算和回调保留 JS number 数据。组件不做异单位转换、负数合计或业务校验。最多五个节点用于保证有限宽度下端点标签与完整路径可辨；更大数据集先由业务聚合。需逐笔精度时，不依赖视觉粗略估计，展开精确明细。

| CSS 变量 | 默认浅色 |
| --- | --- |
| --fw-bg | #f9f8f4 |
| --fw-ink | #26322f |
| --fw-muted | #606962 |
| --fw-line | #d8ded6 |
| --fw-flow-1 … --fw-flow-5 | #39776c、#a77834、#7976a3、#557c9c、#a45f72 |
| --fw-radius | 14px |

宿主 data-theme="dark" 时有对应深色默认值，并可逐实例通过 style 覆盖。所有路径用真实数值计算 SVG；无需图片、字体、在线资源。React 19.3.1 + CSS/SVG，使用仓库 esbuild 0.27.0、Node.js 24 构建。源码 FlowWeave.tsx / flow-weave.css，demo.tsx 为示例层，embed.tsx 使用同一组件注册 md-flow-weave。本地仓库根目录 npm ci / npm run build，打开 dist/change-beacon/ 或 dist/change-beacon/demo.html。

## Design Review

- 基准：2026-12-31 最新 main a39ac1f81a09449f63d65e71a7df93bcb2ff0b4d，候选 #037 原来是 Kern Joint（slug change-beacon，原史 Change Beacon）。改前在原始真实构建中保留列表、详情两处各 1440/390px × 浅深主题的首帧、鼠标拖动中、松手落定共 24 张截图。旧版字偶距编辑和新作流量分析是重新选题非功能小修，无法共用业务数据和手势；列表与详情采用相同视口、主题、未加站点样式的浏览器操作环境，保留正式网址、作者、日期和历史 replaces 字段。旧代码和旧评分不改，新作仅复用共同站点壳。
- Radar 实际读取 8 张（命令 dot 作者池，成功）：24-07 轮廓影响阅读、24-08 字格到达、31-01 重排身份可追踪、24-01 中断、27-04 扰动、24-06 固定关系弧线、26-07 标签/指向分工、26-03 文字逐步抵达。三候选比较：二维流量归向桥（运营处理来源分流/去向合计，取代交叉矩阵）、字图留白适配（标题安全区形状重排，与 Paragraph Loom、Contour Type 重叠较高）、状态移交册（追踪身份，和 Priority List、Motion Kit Trace Table 的重排跟踪较近）。选择归向桥为真实数量分析。26-07 的标签和指向分工启发把始末标签留在固定两列、连接在中间；31-01 的保留身份原则仅支持不重排观念，没有复制重排动效，不追溯外部案例。24-07、31-01 探索被舍弃的候选照实记，不声称全卡用于作品。
- 查重：main catalog.json / trials.json 及可见在做选题。与 Mosaic Dive 逐层定位、Route Fork 单路线选择、Split Bar 单维份额、Slope Ledger 两点差异、Motion Kit Trace Table 记录重排不同，本件双向集合流量守恒，同一单位的带宽严格统一比例。Impact Trace 依赖关系图着重影响传播，非数量守恒，本作品不传播、不推断因果；Duplex Proof、Stagger Score/Entry Cadence、Rift Stack/Folded Spine、同步在作 Signature Pair 拼版与 Reconcile Pair 逐笔配对也不重叠。保留类别和机制上的开放选择。
- 真实竞争原型：相同 3×3 渠道/状态数据，制作数值矩阵及等比例流带 SVG 同屏截图。矩阵准确而紧凑，但想看「自然搜索主要流到哪」需逐格比较数字；带宽让 320→购买及社交推荐→咨询立即显著。交叉边和极细路径在 SVG 中会产生辨认成本，不能替代数字，所以保留两列精确读数、点击任一端点、具体路径或展开精确明细；选中后读数变为匹配流量，原始形状和总量保留，避免选择后路径重排令人失去对照。实际浏览器 480/530/320/70 路径数值、回调和路径个数核对，未做真实用户认知用时实验。
- 本体独立可用（通过）：公开 React Props / HTML data-props 与回调；独立主区渠道转化和 280px 窄物流侧栏，除了宽度换真实业务数据、长中英文、皮肤，主区选择搜索渠道得 a:320,b:120,c:40 |480；侧栏选择零售到达仓得 x:125,z:370 |495；实际用于更新宿主记录列表。动态收窄 320px、同页两实例独立换肤/操作/卸载、原组件无站点 CSS、可控复位/禁用/空数据恢复。没有宿主私有结构、模拟业务提交或演示面板。初始化默认值和异常数据只映射实际有效记录。
- 视觉完整精致（通过）：首帧的 1,000 总量、源色及带宽，与末端数量对应，匹配时带形位置固定、非匹配淡出、两侧读数同步到匹配数量；过程帧未见错位。源色为低饱和青绿、赭色与灰紫，像不同渠道在分析面板中的逻辑编码，深色用提高亮度的同色系而不是单一荧光点缀。长名字在窄侧栏会自然断行，ResizeObserver 实测标签高度增加行距，无重叠。有限空间时英文可能在词内断行，名称完整。路径交叉时直接点选局部可能不如矩阵确定，首次易尝试两侧标签或流带，结果区清晰给出选中关系。没有额外动画参数；速度仅是过渡反馈，数据与样式才是可复用输入，避免用调参面板替代核心选择。
- 工程与浏览器：npm run build（289 TS 文件，VectorPad 已知遗留类型告警不涉及本作），npm run test:unit 24/24，npm run test:smoke 3/3（81组件、240页、MCP）。Chromium 158 自动化真实鼠标/键盘/截图、触屏模拟、两种无站点样式宿主；正式列表 / React 详情 / HTML 演示 × 1440/390 × 浅深 12 组，8 条路径及 1,000 总量准确，来源 480、去向 530、单路径 320，清除恢复全量，无横溢。不同配置的复制 React 代码和 HTML data-props 实测；换肤、两实例、长标签、实际回调消费、卸载重挂载、禁用、空数据、窄容器及动画减少均有断言。不是用户研究；真实设备触控、Safari、屏幕阅读器实际语音、极大量业务数据未验证。图表有原生端点按钮、SVG 路径键盘操作、细路径的原生精确明细按钮、匹配结果 aria-live，不以颜色单独表达用途。
- 四道否决题：① 双示例及不同输入有效，过。② 独立 React/HTML 各主区与侧边栏真实过滤记录并使用输出，过。③ 仅使用公开 Props、事件、CSS 变量，不依赖站点和调参，过。④ core 的定量流向筛选与守恒有独立复用价值，已查两库和在做方向，过。
- 全量作者评分（按 AGENTS 五组顺序）：交互 [8,10,10,10,10,10] = 29/30；动效 [10,10,10,10,10] =25/25；布局 [10,10,8,10] =19/20；可用性 [10,10,10] =15/15；工程 [10,10] =10/10。技术原分 98。交互扣分：多路径交叉与极细流直接点击的发现成本，精确明细可解决但需要一步展开；布局扣分：极窄跨语言长标签会在英文字内断行。创新 2/5：成熟的等比例 Sankey 可视方式，本件的选中态精确数字与原构图持续对照、公开筛选记录，在具体分析场景有感知价值，不声称新发明。综合 98×0.95+2=95.1。作者自审通过，实际发布须最终独审明确 PASS，并由根 Dot 核对授权和部署。
- 最终补测：上列浏览器测试扩展至 140 项通过。实际 SVG 路径键盘 Tab/Space 到达并返回 a:320；切换第二套演示 560、来源 250；中间透明度位于 .13–.68，再连续切换到新目标后反向、最终匹配 3 条且淡出值 .13；清除时焦点保持在稳定按钮；过滤负值、未知端点和重复 ID，极小正流量 0.000001 仍按比例完整显示 54 逻辑单位宽度，零流节点返回空匹配与 0；0 pageerror。

### 独审 V1 退回后的修复

- 独审指出：合法的相同端点、相同数量、不同 ID 的两记录原本在精确明细与 SVG 可访问名称中不可区分，选中返回正确不代表用户能判断所选对象。对照独立 320px 深色宿主用 INV-1001、INV-2002 两笔 x→a、各 5 箱复现。最终识别可见端点名和格式化值的冲突，只有冲突路径的精确明细显示稳定原始 ID，SVG 可访问名称和浏览器提示添加 ID，选中结果也显示 ID；正常路径仍保持简洁。没有合并或改写原始 ID，流带带宽与记录数保持准确。
- 同条件修复复验：React 和无 React 预装的普通 HTML 两宿主均在真实路径明细看到 INV-1001 / INV-2002，第三条不同路径不出现 ID；点精确明细输出 INV-2002|5，Tab/Enter 选 INV-1001|5，SVG Tab/Space 选 INV-2002|5，直接鼠标分别点击两个 SVG 端点各返回其真实 ID，模拟触屏选择亦准确。两处 320px 无外部横溢，截图保留默认、选中结果，34/34 专项断言通过。原先 140/140 全量浏览器断言仍通过，构建、24 单测、3 套 smoke 复验通过。作者维持最终评分 98×.95+2=95.1，交互与布局原扣分仍保留；等待最终独审 PASS。

### 独立视觉审核（V2 最终版本）

PASS，先独立实测再读作者记录。最终 TSX SHA-256 `bc3feb20c12e941bb21742785f5fcde4c072eb2fdc40ff50fdbab5cdbbdfec07`，CSS `8a050eb765addba61675be41ebfcc30448980fe4e57e32b8655f380ff4ddb76e`。本体独立可用与视觉完整精致均通过。12 组列表/详情/HTML × 1440/390 × 浅深主题及 React/HTML 各两布局独立验证，真实宿主使用匹配记录与总量；首见直接点击最宽流带获得 320/32%，细带有独立精确明细按钮。所选流带位置和真实宽度保持，非匹配淡出优于重排以保留全图参照。V1 发现相同端点且同值的两条路径无法从标签区分，V2 实测 React/HTML 均可分辨 INV-1001 与 INV-2002，分别返回对应 ID 及 5；正常路径不添额外 ID。键盘、快速反向、禁用/空/重挂、模拟触摸、实际复制片段和无运行错误均通过。旧字偶校距属于不同用途，保留历史入口，不宣称同类任务连续性。真实 iOS/Safari、物理触屏、读屏及穷尽数值精度未验证；不代作者评分。
