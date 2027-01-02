# 字段织接 · Field Stitch

Core · 手势与交互操作。用于导入 CSV、表格迁移、API/Webhook 字段配置中的一对一端口映射；主体不是业务导入器。两侧提供稳定字段 ID、显示名、可选样值，宿主从结果取得实际 ID 对并据此转换记录。鼠标从任意一端的端口拖到对侧端口；触屏也可以依次轻点两个字段；键盘用 Tab、Space / Enter；Esc 或 Cancel 放弃尚未接通的线。连接同一对不会重复提交，连接被占端口会解除其旧关系，× 单独解除。拖出释放、取消、失焦不会改动已提交映射。没有业务请求或自动保存。

## React + TypeScript

```tsx
import {useState} from "react"
import {FieldStitch,type FieldPair} from "./FieldStitch"

const sources = [{id:"product_code",label:"货号",detail:"B-018"},{id:"qty",label:"库存",detail:"48"}]
const targets = [{id:"sku",label:"SKU"},{id:"stock",label:"In stock"}]
const original: Record<string,string> = {product_code:"B-018",qty:"48"}

export function InventoryImport(){
  const [pairs,setPairs] = useState<FieldPair[]>([])
  const record = Object.fromEntries(pairs.map(p=>[p.target,original[p.source]]))
  return <><FieldStitch sources={sources} targets={targets} value={pairs} onChange={setPairs}
    sourceLabel="库存表列" targetLabel="商品字段"/>
    <output>{JSON.stringify(record)}</output></>
}
```

## 普通 HTML

无需安装 React，将 `embed.css`、`embed.js` 放在页面旁：

```html
<link rel="stylesheet" href="./embed.css">
<md-field-stitch data-props='{"sources":[{"id":"ts","label":"sent_at","detail":"2027-01-02T00:00:00Z"},{"id":"code","label":"event_code","detail":"EVT-08"}],"targets":[{"id":"time","label":"Created at"},{"id":"event","label":"Event ID"}],"sourceLabel":"Payload keys","targetLabel":"Schema fields"}'></md-field-stitch>
<output id="record"></output>
<script>
const widget = document.querySelector("md-field-stitch")
const original = {ts:"2027-01-02T00:00:00Z",code:"EVT-08"}
widget.addEventListener("field-map-change", e => {
  document.querySelector("#record").textContent = JSON.stringify(
    Object.fromEntries(e.detail.map(p=>[p.target,original[p.source]]))
  )
})
</script>
<script defer src="./embed.js"></script>
```

### API

| Prop | 类型 / 默认 |
|---|---|
| sources / targets | `Field[]`（必需；空数组呈现空态） |
| Field | `{id:string,label:string,detail?:string}`，同侧 ID 唯一，重复 ID 取首个。detail 仅用于显示。 |
| value / defaultValue | `FieldPair[]`，默认 `[]`；每对 `{source:string,target:string}`；value 存在时受控。 |
| onChange | `(pairs:FieldPair[])=>void`，仅本次有效连接或解除时返回完整映射，HTML 事件 `field-map-change` 的 detail 为同数组。 |
| sourceLabel / targetLabel | `Source fields` / `Destination fields`，可替换为宿主标题。 |
| disabled | false；禁用时取消未完成操作。 |
| className / style | 可选；局部 CSS 变量换肤。 |

外部 value 优先；不合法 ID 和一对多/多对一冲突取首个有效对，忽略无效项。受控外部数据更新不会伪造用户事件，宿主应同步更新其持有映射；非受控值随字段移除裁剪。HTML 可用 `element.setProps({...完整配置,value})` 原位更新受控值，或设置 `data-props`。未实现字段类型转换、自动建议或同一来源的一对多映射；映射只是字段 ID，不执行导入。

| CSS 变量 | 默认 |
|---|---|
| --fs-bg | #f6f2e9 |
| --fs-card | #fffcf7 |
| --fs-ink | #172b29 |
| --fs-muted | #5e6c65 |
| --fs-border | #d5d9d0 |
| --fs-accent | #006b60 |
| --fs-fill | #d6e9df |
| --fs-radius | 13px |

源码 `FieldStitch.tsx` / `field-stitch.css`；`demo.tsx` 与 `embed.tsx` 接入同一主体，HTML 注册 `md-field-stitch`。React / React DOM 19.3.1（项目依赖），浏览器原生 Pointer Events、ResizeObserver、SVG、CSS 容器查询；构建 Node 24 / esbuild 0.27。仓库根目录 `npm ci && npm run build`，然后 `npm run preview`。

## Design Review

- 规则基准 main `a70c656ecb6028b89023da92c739c84ead6483fa`。定题前执行 Dot Radar 命令，成功读 8 张。2026-12-27-02「来源与归宿稳定」影响端点位置与连接保留，2026-12-24-05「最新输入立即接手」影响拖动取消与直接重接，2027-01-01-02 提醒拖动作为明确提交前预览而非不断写入。并未采用原卡浮层、滑动胶囊、涂选时段。状态形变、保持按压、毛发互动、中心收拢、环绕数据也未采用。
- 选题独立：回看目录 59 正式、24 试验及可见分支。考虑状态标记（Muse 状态形变标已覆盖）、时间涂选（扫选键阵、时段选择接近），选择 CSV/API 数据映射。与双向对账不同，不依赖数值一致性，不是核验付款；与流向织桥不同，不编码量值或比例，仅编辑稳定字段映射。一对一是本组件明确边界，不声称覆盖所有导入业务。无需补充效果调参：实际用途通过字段、映射、标题及换肤配置实现。
- 对照：传统每目标一个下拉框，和双列直接端口连接使用同一组 CSV 与联系人字段。实际浏览器下拉原型分别选 email_addr / full_name，能表达最终匹配但无法同时浏览所有来源、连线或直接跨列配对；双列原型初始已连两对，拖 organization 到 Company，直接显示第三对。第一版完成后、全面接入验收前进行了实际对照，不声称先于写代码的完整原型。保留两列与直连，窄屏仍优先字段标签并允许换行。
- 第一眼实际体验，端口与跨列线提示直接连接；初版截图发现已映射线在加载时从半截开始画，有短暂误读风险；最终初始连接完整显示，只在新连接时短暂描线。初版只支持来源起拖，目标端口同样暗示可拖，已改为任意端起拖、点选亦支持两种顺序；保留已提交线，预览线虚线跟手，松手才变更。触屏在端口锁定拖动，行内纵向可滚动；减少动态效果取消描线，结果仍即刻呈现。
- 两项强制质量：独立可用通过。通过公开 API 验证订单导入侧栏和 Webhook 事件映射主区，React、普通 HTML 各自两种结构，宿主把实际 ID 对应用到原始订单/事件对象并输出转换记录；取消不写数据。视觉完整通过：看首帧、拖动虚线、连接/解除落点，实际 CSS 变量换肤后两实例互不影响，窄屏保持端口和标签。HTML 宿主实测发现最初根节点变量声明覆盖继承值，改成 var() fallback，浅紫与默认暖白两实例实际分开显示，复测通过。

### 作者实测与评分

初审版本 SHA256：TSX `5d5e7e9a4b651fade03cf35624d2e6e5ccd7f3af555be63e5236e95c1320ba6e`；CSS `2b435d259105823e61f439903ca1418080263f37516a49f5a285c7931a478cd9`；demo `e40fc0516e7e322a3f428d0b3b5ceeb20a2e48b7ebc3b2fbfb54cf68d618a27c`；embed `374d1497b634df273990e391a7b1a7f28139e78f79b1bac3c67b4a22245b07a3`。

Node 24 · Chromium 实际浏览器自动化输入和截图观察：443 项通过（列表、详情、HTML × 1440/390 × 明暗 12 组 300 项；独立 React、HTML 各窄侧栏和宽主区 132 项；CDP 模拟触屏 11 项）；另外从详情提取 React 与 HTML 代码片段，使用本地构建资源替换未上线的绝对地址，原样接入、连接输出，8 项通过。非法 ID、重复 ID、原型名 ID、长文案/引号/尖括号、无效 detail、默认冲突值、重复连接无事件、迅速反向替换、真实中间描线与结束、外部值中断拖动、非受控移除字段不复活、空集与禁用 24 项通过。合计 475 项。作者没有真实用户参与或真机测试，不以数量代替审美判断。

实际取舍复测：两个端点都可拖起，触屏用端口拖和顺序 tap；鼠标拖出、Escape、浏览器合成 blur、CDP touchCancel 不提交，取消后可立即重新拖。控制端拒绝变更时 UI 仍保留外部值，外部接受立即更新且无虚假回调。React/HTML 宿主实际输出订单收货地址、订单号、Webhook 的时间，双实例不同 CSS 变量、动态缩到 255px、放宽、卸载/重挂互不影响。三处页面配色与控件一致；无页面异常。首帧与落点截图保留在本次测试工作区。动画中间实际 offset 介于 0 与 1，270ms 路径描线；快速替换落于最终 ID，减少动态时 CSS animation none。真实 Safari、触控设备、屏幕阅读器及持续高刷新率性能未测。

工程：npm run build 成功，项目 TypeScript 检查 305 文件，原有 VectorPad 试作 TS2305 由项目脚本明确标为已知旧问题。node tests/run.mjs check 5/6（Radar 测试把当天 2027-01-02 写为无效的未来排除日期，原脚本与测试未动，本次实际读取成功；其余含 84 条 MCP 目录和构建索引通过），browser 2/2、motion 1/1。无新增相关构建、注册、交互或运动回归。

- 合理交互 10/10/10/10/10/10 = 30：双向端口入口、即时虚线、一次输出、冲突/空/禁用、取消和外部更新复测。
- 动效连续 10/8/10/10/10 = 24：实际中间帧、快速更换和最终状态；未做真实刷新率帧时剖析。
- 可读布局 10/10/10/10 = 20：长中文/英文、360/255 窄宿主、真实输出、端点位置随布局重算。
- 可用与无障碍 10/8/10 = 14：原生按钮、真实 Tab/Space/Enter、焦点、CDP 触屏拖接、减少动效；非真机。
- 工程复用 10/10 = 10：React 与 HTML 同源、复制片段、受控/非受控、换肤、重挂与双实例；无持续计算，卸载断开 observer/事件。

初审版本作者评分：技术原分 98，创新 2（一对一端口直接双向连接、保留全部关系并可原位重接/解除，而不是发明数据映射，原型对照可感知收益），综合 95.1。四题均过：① Demo 联系人配置与 README 库存/Webhook 例不同；② 订单导入和 Webhook 两种宿主均用公开接口得到实际新记录；③ 不改源码或额外面板；④ core 轨道，独立查重、原型比较及实测具备复用价值。作者自审通过，仍需最终独立审核 PASS。

### 独立初审与修订

内部独立视觉审核员先体验后读作者记录，旧版 465 项独立 Chromium 断言通过，覆盖三处 1440/390×明暗共 12 组、React/HTML 各两种宿主及模拟触控，独立性通过，视觉主体与连线明确，但结论 **REVISE**，不是 PASS。已映射 full_name→Contact name 拖向已映射 email_addr→Email address 之前，两条旧线都保持原样，松手 2/4→1/4，未预告两条旧映射被替换。作者送审后另用原地拖动、按 Esc、原地松手复现重新点选。两条缺陷必须修后复审。

修订保持相同配色、布局、操作，不增加弹窗或确认：以新虚线作预览，将会被移除的旧线暂时降为浅色虚线，提示将断开的来源、变为未映射的旧目标及预计计数，核心实际值仍为旧值直到释放。点选后鼠标悬停或键盘焦点也预示代价；同对连接不再提交。取消捕获时只拦截该次鼠标/触摸合成点击，不拦截正常键盘操作。390px 实测发现 Cancel 文字折行，紧凑布局宽度范围扩大，取消按钮不折行。保留初审截图/对照截图与现有测试记录，不沿用旧版本通过结论。

最终修订候选 SHA256：TSX `9d720c61104ef4187d9b47520db4650bcd7c9cfceae58a3c4d7cf561d0a9df85`；CSS `6b9bad8f5a8be1da74f69c5642bad779c92aa01d25ebf1b67d39d89439fe547c`；demo 与 embed 同初审版本。重新构建并完整复测原 443 + 24 + 8 项，共 475 项通过。额外 44 项针对两项修复（700/390 容器），包括冲突前旧线数量、淡出、预测 1/4、实际仍为 2/4、释放后真实 1/4、改版组合状态、两端在原地 Esc 后松手不再选中且仍能用 Space、新的 hover 预览取消；**最终作者实测共 519 项通过**。窄屏最终截图 Cancel 完整不折行。目录、详情和 HTML 明暗复测 12 组，独立宿主 4 种，代码片段和触控再次通过。相关 browser 2/2、motion 1/1、check 5/6（同一未改 Radar 日期过期测试失败）。

最终作者自审：两项强制质量通过；四道否决题通过；五组最终原分依次 10/10/10/10/10/10、10/8/10/10/10、10/10/10/10、10/8/10、10/10，分组 30/24/20/14/10，技术原分 98，创新 2，综合 95.1。初审版本评分不能用于发布；现结论基于最终修订实测，仍须独立复审 PASS。复查可见在做 PR #33 扇面选卡 / Fan Pick，与字段映射无核心雷同。最终候选仍为本日唯一 Dot 新作。

### 最终独立复审

**PASS**（最终 TSX、CSS SHA256 与修订候选一致）。审核员先独立实测再读作者记录，独立 Chromium 718 项通过：465 项完整回归（12 组三处桌面/窄屏浅深 384，React/HTML 各两种实际宿主 70，模拟触屏和减少动态 11），双冲突正反向/点选悬停/Tab/原端 Esc 与随后 Space 专项 225，独立宿主真实冲突输出专项 28。两项强制质量均过。实际双冲突预览两条旧线淡虚线，新线深绿虚线；提示 disconnect email_addr · Contact name becomes unmapped · 1/4 mapped，实际 2/4 和旧字段值保持直到释放。390px Cancel 单行可见，双向、鼠标与键盘预告一致。窄订单宿主 React/HTML 实际预览保持 {address:'西湖区测试路 18 号',order:'O-2027-001'} 与事件 2，原端 Esc 松手无误选且仍事件 2，提交后 {address:'O-2027-001'} 与事件 3、1/3；两个接入一致。实际地址、订单号、region 数据传回宿主，独立皮肤、禁用、卸载重挂通过。修订解决全部初审缺陷，未真机/Safari/读屏/高刷新率性能，无其它阻断。独审未改源码、代评分或发布。
