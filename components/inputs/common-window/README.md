# 共时窗 · Common Window

基础款（core）。在跨部门会议、服务人员排班或多人评审预约中，宿主给出每位参与者的真实可用区间；本体计算所有人的交集，只允许选择能容纳完整时长的开始时间。选择窗贯穿参与者的时间带，显式显示开始和结束；不替宿主预约、提交或修改日历。

## React 接入

```tsx
import { CommonWindow, type WindowSelection } from './CommonWindow'
const participants = [
  {id:'venue', label:'场地', free:[{start:780,end:900}]},
  {id:'coach', label:'老师', free:[{start:810,end:960}]},
]
function Booking({onPick}:{onPick:(slot:WindowSelection)=>void}) {
  return <CommonWindow participants={participants} rangeStart={780}
    rangeEnd={960} step={30} duration={30} onSelect={onPick}/>
}
```

## 普通 HTML 接入

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-common-window data-props='{"participants":[{"id":"venue","label":"场地","free":[{"start":780,"end":900}]},{"id":"coach","label":"老师","free":[{"start":810,"end":960}]}],"rangeStart":780,"rangeEnd":960,"step":30,"duration":30}'></md-common-window>
<script>
  const panel = document.querySelector('md-common-window');
  panel.addEventListener('common-window-select', e => {
    const {start,end,duration,participantIds} = e.detail.value;
    // 宿主可以用参与者 ID 和实际分钟区间完成预约。
    console.log(start,end,duration,participantIds);
  });
</script>
```

React / React DOM ≥18，无额外依赖。HTML 使用同源 embed.js 与 embed.css，不须预装 React。分钟量为同一天内本地时间（0=00:00，1440=24:00）；宿主负责时区、日期与权限，不处理跨天或 DST。并发预约时仍须由服务端核验。

| 参数 | 默认值 | 定义 |
|---|---|---|
| participants | 必填 | 1–12个参与者，每个 ID 唯一、非空，label 可替换，free 为 {start,end} 数组。重叠或相邻区间合并；非法区间忽略；无有效参与者时不允许选择。 |
| rangeStart, rangeEnd | 540,720 | 视图分钟边界，0–1439、0–1440，逆序视为无效。 |
| step | 30 | 可选开始间隔 15–120 分钟；不会把不足完整时长的空档算作可用。 |
| duration | 60 | 会议时长 15–240 分钟，任意整数。 |
| value,defaultValue | 未控制、首个有效开始 | 受控外部开始分钟，或不受控初值。null 表示未选，无效选择不冒充已选；外部更新使旧值失效时回到未选。 |
| label | 共同空档 | 可访问名称和当前读数标签。 |
| disabled | false | 禁用所有选取，保留图和读数。 |
| onSelect | 无 | 选择不同有效时刻时才返回 {start,end,duration,participantIds}。受控时是选择请求，宿主以 value 确认。 |
| className,style | 无 | 局部换肤及宿主扩展。 |

左右方向键、Home/End 在可用开始项之间切换，Tab 和 Enter/空格也可选择。窄容器横向滚动自己的时间区域，不影响页面；边界标签保留在左侧。初次 mount 和外部配置更新不发事件。HTML 的 `setProps(next,false)` 原位更新，`props = next` 重挂载，事件 detail.value 与 React 一致。无循环动画、计时器或网络请求；尺寸观察器卸载时断开。

换肤 CSS 变量：`--cw-ink`、`--cw-muted`、`--cw-free`、`--cw-free-ink`、`--cw-accent`、`--cw-accent-ink`、`--cw-track`、`--cw-border`、`--cw-panel`、`--cw-label-bg`、`--cw-window`、`--cw-radius`。所有变量有局部主题默认值。演示在页面外可切换数据，不包含业务约课外壳；不另设调参面板，真实日程数据与时长由宿主公开参数提供。

## Design Review · 2026-12-30 · V2

规则基准 734c72dfc1821d7607cee3278e390045c2ab0cc0。开工查最新 main、AGENTS、DOT、README、design、COMPONENT、INTERACTION、MOTION、PREVIEW、VISUAL_REVIEW；两库查重 53 条正式、24 条试验记录，无开放 PR，今日尚无 Dot 正式作品。时段选择针对一份预约余量，咬合区间调整连续上下限，额度平衡轨转移总量；本作选择时长固定的多方可用交集，不修改各方时间带，不替代预约服务。创新方向为 core。

Radar 实际运行原命令读取 8 张，无报错。深入比较 2026-12-26-07（读数与所指分离，采用上部固定精确读数及下部真实时窗）、2026-12-24-01（可中途切换，选定窗从当前画面滑向最新有效开始）、2026-12-29-02（吸附与速度取舍：候选是离散有效开始，未采用抛掷，避免误选会议时间）。其余浏览后舍弃，没补抽，不追溯原作。原型同一组可用日程，比较只列两个可约时段与三方连续时间带 + 共同窗。实际浏览器 900px 截图显示前者只提供可选结果，无法看到研发10:00前没有空档、设计11:30后无空档；后者可辨认限制来自何方。选择保留时间带，代价是窄容器需局部滚动。第一眼操作入口为底部可用时刻，非连续拖动或各方时间带；后者是只读日程，不应暗示编辑。比较明确了无需额外业务工具。

**实测与修复：** Dot 云端 Chromium，1440/390 × 浅深 × 正式列表、React 详情、HTML 演示 12 组，实际点击/模拟触屏切换10:00至10:30，画面到11:30且11:00不可选，无页面横向溢出。React 和 HTML 独立宿主各两组结构（会议预约主栏、场地/老师排班窄侧栏），从详情实际复制两种片段、用公开接口接收完整区间和参与者 ID，另测 160px 容器动态缩放、长中英文与换肤，两实例操作/卸载/重挂独立。首次换肤实测发现内部令牌覆盖宿主继承的变量，V2 改用局部计算令牌引用宿主公开变量，主栏仍保留绿色、侧栏可独立改棕色，原样复测通过。受控外部设置、无可选时长、禁用、空/重复参与者和区间相接合并验证通过；异步 HTML 原位更新等到真实渲染后复测，非组件故障。真实 Tab 进入，左右/Home/End、Enter 重选不重复事件，按下移出松手不提交；运动中 55ms 采样选择窗位置确实在两目标之间，反向改选准确收尾，状态马上更新，无积压。减少动态效果直接落点。真实设备、Safari 和实体读屏未测。自动浏览器断言 92 项通过。npm run build 通过，既有 trials/vector-pad 的 legacy PleatPane 类型提示未修改；check 6/6、browser 2/2（78 个组件注册、嵌入回归通过）。

**两项强制质量自验：** 本体独立可用 PASS，宿主以真实时间/参与者接收选择、控件不依赖演示业务或调参；视觉完整精致 PASS，线性时间带展示各方空档，选择窗位置与时长一一对应，首帧、切换过程与落点均能辨认。局部滚动保留时间跨度；极窄时较长选择窗不能一眼全见但精确读数和可选开始保留。没有因新增装饰而增加交互。作者未把只是实际可选的组件当作完成预约。

**四道否决题：** 1 PASS，README 接入场地/老师数据不同于会议及甲方制作 demo；2 PASS，会议主栏及排班侧栏两种结构，React/HTML 真实回调传给宿主；3 PASS，公开 Props/HTML 事件、CSS 变量，不覆盖私有样式；4 PASS，core 独立算法、两库查重、等时长时间窗原型验证。

| 技术维度 | 原始分 | 实得 |
|---|---|---:|
| 合理的交互 | 10/10/10/10/10/10 | 30 |
| 动效流畅性与连续性 | 10/10/10/10/10 | 25 |
| 内容可读性与布局适配 | 10/10/10/8 | 19 |
| 可用性与无障碍 | 10/10/10 | 15 |
| 工程质量与复用性 | 10/10 | 10 |

技术原分 99：窄容器必须在本体时间轴局部滚动才能看到全部时间范围；未阻断选取。创新 2/5：成熟多方排期模式，把可选开始、完整时长和相交的约束可视化为一条联动窗，相比只展示可约列表更容易追踪限制来源；不宣称原创了会议时间选择机制。综合 96.05（99×.95+2）。作者自审通过，独立审核待记录。

**V3 复审修订：** 首次独立检查在 390px/更窄侧栏发现参与者名称被缩略，仅有 mouse title，触屏不能可靠识别同前缀人员。改为完整自然换行且与时间轨道共享动态网格行，保持贯穿窗和各方纵向对齐。作者重新构建、check 6/6，重跑 92 项及 160px（React、HTML 两格式名称全文、文字盒高宽与轨道中心对齐）均通过。测试宿主暗色自定义暖色调用改用高对比浅暖色；组件默认配色、公开接口不改变。极窄时英文名称自然折行，时间范围仍须局部滚动；已在布局项扣分，不重复扣。最终技术原分 99，创新 2，综合 96.05，四题 PASS。

**独立 V3 PASS：** Dot 内部独立视觉审核员先从实际列表首次体验，明确认出三方空档、共同窗及底部绿色可选开始。实测 12 组 1440/390 × 明暗 × 列表/详情/HTML，10:30–11:30、方向键回 10–11、11:00 无效禁用；另独立 React/HTML 两种布局的 4 组实际事件（会议 {start:630,end:690,duration:60,participantIds:[design,pm,eng]}、排班 {start:870,end:900,duration:30,participantIds:[venue,coach]}），受控更新、禁用、无解和卸载重挂均通过。约149px实际内容宽长中英文完整，轨道行同步约50.2/77px，选中仍可见，暗色暖色换肤看图复验通过；非整步范围540–665与相邻空档合并、45分钟会期仅570/600可选，10:00–10:45实际窗左40%宽30%，空数组与减动0s均通过。取舍对照临时遮去贯穿窗，分散时间带和数字需逐行心算；恢复窗便于直接追踪完整会期，按钮入口明确，不强行增加拖动。两项强制质量均 PASS，成熟模式的实用细节，最终判定 PASS。模拟触控非真机；不声称已验证 Safari/实体读屏。独审对应 SHA256：TSX fe19fa7ed3f9cc33dfd3aadd4a6f5bba3486b64362984d3be1d80f7a82247379，CSS 4657d3c97d9bf8ccbeba0ee9da40f3dabbb69c2b6b362d5a4616c19c10df49f3，demo 831a9af82aa1a0460384f560dd9bc2115d0f2181721b68d15c2f6342ba558666，embed 31f3f6166c82d7e9415e8f705dd3bb369dae640f0548738ee7d8944d5fc5f59c。
