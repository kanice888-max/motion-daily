# 双向对账 · Reconcile Pair

**基础款 / 数据与信息可视化**。在小商家记账、采购核销或退款核对界面中，以两列账本代替反复切换流水/凭证页。直接点选一左一右，立即比较金额；只有同额、尚未配对的两笔才可确认。匹配后两侧仍留原位，配对编号相同；点已配对行会唤回两笔，可主动解除。组件不推断商户身份、不自动对账、不提交银行交易，也不保存财务数据。此组件只处理同一货币、精确分为单位的一对一匹配，宿主对最终业务结果负责。

本版替代历史 #036 的 Corner Cut / 切角牵引，正式入口、日期 2026-12-30、最初作品名 Common Window 和网址沿用。切角牵引保留在历史提交 `a39ac1f81a09449f63d65e71a7df93bcb2ff0b4d` 的 `components/physics/common-window/`，旧作品的 API 不兼容新组件。

## React / TypeScript

```tsx
import {useState} from 'react'
import {ReconcilePair,type LedgerPair} from './ReconcilePair'

const orders=[{id:'po02',label:'纸张采购',amount:9800}]
const receipts=[{id:'rc18',label:'纸张凭证',amount:9800}]
function Procurement(){
 const [pairs,setPairs]=useState<LedgerPair[]>([])
 return <aside style={{width:320,maxWidth:'100%'}}>
   <ReconcilePair left={orders} right={receipts} currency="CNY"
     leftTitle="采购付款" rightTitle="收货凭证" value={pairs}
     onChange={setPairs}/>
   <output>{pairs.map(p=>p.leftId+' → '+p.rightId).join(', ')||'未核销'}</output>
 </aside>
}
```

## 普通 HTML

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-reconcile-pair id="editor"
 data-props='{"left":[{"id":"po02","label":"纸张采购","amount":9800}],"right":[{"id":"rc18","label":"纸张凭证","amount":9800}],"currency":"CNY","leftTitle":"采购付款","rightTitle":"收货凭证","value":[]}'></md-reconcile-pair>
<output id="pairs">未核销</output>
<script>
 const editor=document.getElementById('editor');
 editor.addEventListener('reconcile-change',e=>{
   editor.setProps({...editor.props,value:e.detail});
   document.getElementById('pairs').value=e.detail.map(p=>p.leftId+' → '+p.rightId).join(', ')||'未核销';
 });
</script>
```

| 参数 | 默认/范围 | 说明 |
| --- | --- | --- |
| left, right | []（未传或非法时） | 记录数组，每项 id、label、amount（整数分，含负值退款、0；绝对值 ≤10¹²）、可选 reference。各列 ID 唯一，重复/非法项忽略 |
| leftTitle,rightTitle | Bank entries, Receipts | 自定义账本名称，可区分不同业务 |
| currency | USD | ISO 4217 单币种，固定两位小数；非法代码降级普通数字 |
| defaultValue | [] | 初始匹配关系，非受控 |
| value | 未传 | 受控配对数组；宿主以最新值为准；每个 ID 只能出现一次，仅保留双方存在且金额等值的配对 |
| disabled | false | 禁止选择、清理、确认 |
| onChange | 可选 | 用户确认配对/解除时发送完整 `{leftId,rightId}[]` 恰一次；预览差额、Clear、Esc 不发送 |
| reconcile-change | HTML 冒泡事件 | detail 为同一配对数组；setProps 可设置外部 value |
| className, style | 可选 | 本体局部 CSS 变量，如 `style={{'--rp-accent':'#7c3a86'} as CSSProperties}` |

颜色局部变量：`--rp-paper` #f1f0ea、`--rp-card` #fcfaf4、`--rp-ink` #242b29、`--rp-muted` #646c66、`--rp-line` #cfd0c5、`--rp-accent` #176851、`--rp-pale` #dce9df、`--rp-alert` #9c4d20、`--rp-radius` 9px。祖先 data-theme="dark" 提供深色默认值，style 可逐实例覆盖。点击、触摸、Tab+Space/Enter 操作，Esc 清空临时选择。受控宿主拒绝回调时不虚构已匹配状态；重新选两笔可重试。外部记录更改清空试选，无效配对移除。确认后只显示实际匹配状态；非受控组件无存储，刷新需要宿主恢复。

无额外运行依赖，React/React DOM ≥18；`ReconcilePair.tsx` 核心本体，`reconcile-pair.css` 局部样式、`embed.tsx` HTML 注册、`demo.tsx` 示例（虚构财务数据）。从仓库根执行 `npm run build`，访问 `/common-window/`、`/common-window/demo.html` 和 `/docs/`。可通过公开 props 更换异构数据，而非设置与核心无关的视觉调参项。

## Design Review

- 规则基线：main `a39ac1f81a09449f63d65e71a7df93bcb2ff0b4d`；AGENTS/DOT/VISUAL_REVIEW、COMPONENT/INTERACTION/MOTION/PREVIEW/design。2026-12-31 定题前 `node scripts/radar.mjs --author dot` 真实读 8 张：12-24-08 中间态可信，实际保留即时差额而非过渡滚动数值；12-26-07 将指向与读数职责分离，保留双方选中行及固定核验区；12-24-01 启发切换时不让账本原始行移动。动态排字、天气、拨线、水波悉数未采用。没有查外部设计案例或素材。
- 对三种选题比较：①给财务/小商家核销流水与凭证，替代多页面搜索与手工差值判断，收入/采购场景可复用；②规格编辑器的单位换算锁，替代活动单位间换算，但并未找到足够强的新表达；③逐行校读状态，替代手工标注，和章节阅读器、修订择句重叠风险高。选①，成熟基础款。catalog/trials 比对 Space Planner 清理预估、Slope Ledger 数值对照、Mosaic Dive 层级比例、Trace Receipt 进度追溯、Revision Pick 修改选择、Route Fork 单项选择；没有一对一核验/可解除的实际关系输出。可见在做 Signature Pair 打印拼版、Flow Weave 数值迁移、Impact Trace 依赖网络、Duplex Proof 印刷对齐、Entry Cadence 时间轴、Rift Stack 雕塑视觉，主题及机制不同。
- 实际原型对照：同组金额 128/94/32 与 94/128/31，顺序切换单列与两列并置；选第一笔流水/第一张凭证，两种均计算 34 的差额，改成正确凭证均归零。浏览器中两版原型实测并截图；单列看不到已选来源的名称与金额，需 Back 回看；并置方案保留两侧来源与差额，允许先选任一侧。窄屏牺牲两列文本宽度，因此采用换行、极窄堆叠；不是用户效率研究。此款重点是可核查、可撤销的配对，不是图形连线、拖拽或装饰动画。不存在必须靠联线或投放发生的交互；整行按钮加选中标记，金额直接变化。
- 改版对照：未更改源文件前，在旧提交构建的相同 1440×900 浅色列表和详情捕捉默认、拖切角、释放，保留六张基线。新选题无法以相同几何数据或动作比较业务效果；保留正式 URL、日期、分类页/详情/HTML 版式，按相同视口主题实测新任务。旧切角功能不承诺兼容，原路径仍保留历史源。
- 首次体验：列表首帧见两份账本与每行金额；从带加号的整行开始点选左右各一笔；故意选错时立即出现橙褐色 $32.00/Amount mismatch，确认不可用；改选对应凭证后归零，确认后两侧原位保留同一编号与勾，且配对按钮回到未选择状态。点击已配对行，实际同时选中配对的两笔，允许明确 Unpair。纸质低对比底、账本分隔虚线、墨色文本、绿/橙语义色均为财务校核语境赋予，不从图库套色。颜色切换与块边框 170ms 从当前值接续，数字本身即时而非滚动；减少动态关闭过渡。
- 两项强制质量：①本体独立：通过。独立 React/HTML 宿主使用实际数组和差额校验，窄侧栏中文 CNY/长标签与宽账本美元示例输出匹配 ID 到宿主 output；两种布局均可配对/解除，不依赖展示层。②视觉完整：通过。首帧、错配中间态、金额一致、确认后编号、宽窄容器、浅深主题、减少动态效果，检查不重叠、行文案与状态归属。保留真实金额和标记，不将动画结束冒充业务成功。无图片或装饰造型依赖。

### 实测与作者全量评分

最终验收源码 SHA256：`ReconcilePair.tsx 29327af630951a2303704c6ac387781f0ec0e36922bc4d5c42f0de2c33b077ed`；`reconcile-pair.css b42cc5083186b5566a81a94dc944e3ef5915e057ff722030a7575d22d312900a`；`embed.tsx 6a4f17fab4de8cac531b6bd35b7eb34278ab477651704cd201281c7a1dacc6e1`；`demo.tsx b77a26cd32a57372c1d3b9fa6118e37884b41238ef1a611681eea5b2d3507343`。

Node 24，Chromium 158 实际构建（已知其他试作 VectorPad TS2305 警告保留）。真实浏览器自动化：列表、详情、独立 HTML × 1440/390 × 浅深主题共 12 组，每组实点错误匹配 32、正确匹配 0、确认、解除、另一组合错配 1、Clear 和无横溢出，保留首帧/错配/确认后三张截图。移动端用 Chromium 触控 tap 仿真，尚未真机触屏、Safari、屏幕阅读器、持续帧率/内存剖析。使用方法处两段渲染文本与目录字段一致，分别编译/运行实际 React 片段与 HTML 自定义元素，原位核心匹配通过。React/HTML 裸宿主各自两个布局（320px 中文 CNY 长标签侧栏 / 580px 美元主区），通过标准键盘 Tab/Space/Enter 选择并确认，结果写入宿主 output 的精确 ID；同页各实例分别通过公开 style 变量换肤，另一实例不受影响。动态缩至 240px 无溢出，负数等额、Esc 清除、连续切换、减少动态 transition=0s，事件和显示一致。

补充浏览器验证 HTML 受控拒绝提交（配对数仍 0）、外部 value 接纳、非法/重复 ID 过滤、0 分匹配、-10¹²/10¹² 分差额为 -20,000,000,000 美元且不可确认、禁用后恢复、卸载并确认另一实例保持 2 已配对行。React 受控拒绝、外部接纳、禁用、卸载再挂载亦实测，两个实例相互隔离，回调计数一进一出无重复。按住移出释放不触发；CSS 颜色连续性实测初始 rgb(252,250,244)、55ms rgb(236,241,233)、完成 rgb(220,233,223)，中途反向回到初始；无持续运动或后台计算，卸载无持有计时器和自定义监听，审阅过程中浏览器无运行错误。验证方式和证据为作者自动化输入/截帧，不是独立审核或真实用户研究。

按 AGENTS 五组 20 项原分：
- 合理交互 10/10/10/10/10/10 = 30（整行入口、及时差额、一次提交、0/负值/非法/空数据/禁用/极值、Esc/按出、拒绝重试及外部数据恢复）。
- 动效连续 10/8/10/10/10 = 24（输入同步，实际中间颜色和反向、最终落点正确；浏览器截图可观察平滑但未真实刷新率性能剖析，不给第②项满分）。
- 可读性布局 10/10/10/10 = 20（来源、金额、差额、匹配编号，动态容器、长中英及大值、240px 不横溢）。
- 无障碍可用 10/8/10 = 14（原生按钮、键盘完整走通、焦点可见，触控 tap 仿真非真机，不给第②项满分；aria-pressed/role=status、减少动态效果实测）。
- 工程复用 10/10 = 10（同源 React/HTML、复制片段、两类可用输出、外部换肤、双实例、卸载重挂无复响应）。

技术原分 98；创新 2（并置账本与差额原位校核使常规逐步对账的来源/候选关系更可核查，但绝非发明对账或唯一算法），综合 95.1。四道否决题：① 两套异构业务配置均可核对配对；② 两种真实布局使用同一功能且实际输出 ID 被宿主接收使用；③ 仅公开参数/事件/style，不借助隐藏节点、私有 CSS 或演示包装；④ core 轨道，独立实现并查两库和可见进行中题目，原型对照支持复用价值。四题通过。作者自验结论通过，正式发布有待同一版本独立审核 PASS。历史版本基线及评分保存在原提交，不跨作品直接比较分数。

### 独立视觉审核（最终版本）

PASS，Dot 内部独立审核先体验后读作者记录。组件 TSX SHA-256 `29327af630951a2303704c6ac387781f0ec0e36922bc4d5c42f0de2c33b077ed`，CSS `b42cc5083186b5566a81a94dc944e3ef5915e057ff722030a7575d22d312900a`。12 组列表、详情及 HTML（1440/390，浅深），独立 React 与普通 HTML 各两个不同宿主实际应用配对 ID；点击与键盘走通，差 1 分禁用、零/负/大额相等、解除、独立换肤、两实例及卸载通过。首看即从两列加号直接点选；错配差额 $87 和确认禁用能明确阻止误配，等额后才显式确认，原位编号和勾仍能呈现配对关系。极窄宿主重排以保操作。已匹配编号偏小列为非阻塞建议。真实触屏设备、Safari、读屏语音及真实帧率未验证，不影响已验范围；审核未修改源码或代评分。
