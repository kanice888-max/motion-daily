# Pleat Split · original

替换原 Vector Pad（基准 44052b0、历史代码保留在 Git）。旧双轴定位既没有明确被操纵的对象，也没有足够的视觉表现，因此不继续换皮。Pleat Split 将折褶分隔条作为两栏真实布局的物理控制，拖动直接改变两块内容的宽度；不是 Bow Seam 的叠放图片对比。与 Rail Atlas、Sweep Select、Priority List 不重复：没有选项导航或顺序排列。

## 接入

```tsx
import {PleatSplit} from "./PleatSplit"
<PleatSplit left={{title:"编辑区",text:"正文"}} right={{title:"检查器",text:"设置"}} defaultValue={44} onChange={setRatio}/>
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-pleat-split data-props='{"left":{"title":"编辑区","text":"正文"},"right":{"title":"检查器","text":"设置"},"defaultValue":44}'></md-pleat-split>
```

基准是两块内容的可用宽度（不含独立 44px 分隔条）。左右内容接受 title、src/alt 或 text；React 也允许 leftContent/rightContent 自定义内容。value 和 defaultValue 为左栏百分比，onChange 接收更新后的数值；HTML 事件 pleat-change 的 event.detail.value 为新值。支持 disabled、方向键、Home/End、1:1 恢复。窄容器自适应限制最小栏宽，受控值超出时仅显示钳制后的值，不主动提交；正文垂直滚动。CSS 变量 --md-surface、--md-fg、--md-accent、--md-radius、--md-border 可换肤。

本次是用户要求替换的隔离试作，不计入正式目录或当天新增名额。保留旧路径 /trials/vector-pad/；新调用接口不兼容旧 Vector Pad，避免伪装成原组件。

## Design Review · 2026-12-23

- 首轮候选独立视觉审核 REVISE：390px 折褶把手遮住正文。第二版将分隔条分配独立网格列，不再覆盖内容；动态安全宽度与正文纵向滚动保留操作。
- 技术验收：Chromium/Playwright 1440、390px React/HTML、260px 独立侧栏与1080px主内容宿主的 8 组；公开属性更换两套真实内容、暗色主题、实际左右栏宽、键盘与回调。额外测试多实例和卸载、受控值、禁用、空内容、快速拖动反向、pointercancel、真实触摸拖动、240px 双格式极值下左右栏与44px分隔条完全不重叠。无控制台错误。复现：`npm run build`；`ONLY=vector-pad CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；`CHROMIUM_BIN=/tmp/chromium python tests/dec23-three-states.py`。
- 技术原始分（20项，按 AGENTS.md 序号）：交互 10/10/10/10/10/10 → 30；动效 10/8/10/10/10 → 24；布局 10/10/8/8 → 18；可用性 10/10/10 → 15；工程 10/10 →10。合计 97/100。动效连续反向无明显突跳，但未做独立帧耗时剖析；240px 最窄正文可读且无重叠但需较多纵向滚动，长文本/窄布局各扣1分。未验证真实手机或 Safari/Firefox。该分只反映技术。
- 四道否决题：①内容和宽度可替换（照片+文章，两栏文字）；②主内容与独立侧栏实际运行；③ React 和普通 HTML 使用公开参数、无内部源码改造；④独立构思、与两库图片对比/导航/reorder机制查重，保留物理折褶和真实布局能力。本作未申请正式入库，仍为试作。

- 第二轮独立视觉复审：**PASS（试作发布）**。审稿员亲自比较 1440/390/240 三种宽度的 React/HTML 6 组，拖至极值、复位、Home 和中文样例都可操作；240px 文字折行需纵向阅读，实际触屏滚动可读后文。折褶专列与正文无重叠，机械结构与真实双栏响应保留。
