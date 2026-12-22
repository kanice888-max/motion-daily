# Split Bar

朋友聚餐分账，不用打开计算器：整条色块就是这顿饭的 ¥360，每个人占一段，段宽就是他要付的钱。拖动色块之间的把手，钱在相邻两个人之间直接转移——谁多吃谁多付，金额实时变，总额永远不变。

## 场景与交互

- 打开就是完整场景：「周五晚餐 · 分账 ¥360」，我 / 小林 / 阿哲三人默认平均分，每人 ¥120。
- **拖把手**：向右拖，我多付、小林少付；金额按 ¥5 步进吸附，每人最少 ¥20，拖到极限把手停住。
- **双击把手**：相邻两人立刻平分。
- **键盘**：聚焦把手后方向键 ±¥5，Shift + 方向键 ±¥20（把手是标准 `slider` 角色，带 aria 值）。
- **快捷按钮**：「平均分」一键重置；「我多付点」我承担大头、朋友各付 ¥20；「发送收款」给出向谁收多少钱的汇总句。
- 下方列表同步显示每人的百分比与金额，色块太窄时也能读数。

为什么一眼能懂：分账是人人经历过的场景，色块宽度与金额成正比，把手长得就是可拖的样子，不需要任何说明就能上手。机制的巧思在于「总额守恒」——传统分账要逐个输入金额再校验加总，这里拖动本身保证加总恒等于总额，不存在算错。

## 来源（只取原则）

- Splitty 分账应用案例研究：复杂计算需要简单结构化界面给人「算对了」的确定感 https://www.zoearcher.design/work/splitty
- SplitBill 应用评测：拖拽分配、颜色编码总览让分账一眼可读 https://scoutforge.net/apps/splitbill

## API

React：

```tsx
import {SplitBar} from "./SplitBar"

<SplitBar
  title="周五晚餐"
  total={360}
  people={[
    {id: "me", name: "我", color: "#2f7d5b"},
    {id: "lin", name: "小林", color: "#e8a33d"},
    {id: "zhe", name: "阿哲", color: "#5b7fc4"},
  ]}
  onChange={c => console.log(c)} // {amounts: {me, lin, zhe}, total}
/>
```

普通 HTML：

```html
<md-muse-split-bar title="周五晚餐" total="360"></md-muse-split-bar>
<script>
  document.querySelector("md-muse-split-bar")
    .addEventListener("split-bar-change", e => console.log(e.detail))
</script>
```

## 设计复盘

- 初版把手只是细线，截图看不出可拖；改成白色胶囊握把 + 双竖纹，悬停/拖动时放大， affordance 一眼明确。
- 金额同时放在色块内和下方列表：色块被拖到最窄（¥20）时文字会裁切，列表保证始终可读。
- 副标题直接写操作说明「拖动色块之间的把手，谁多吃谁多付，总额不变」，配合场景标题，3 秒内知道干嘛、怎么用。
- 最终验收：桌面与移动截图检查初始、拖动中、发送后状态；层级清楚、无溢出、无跳位，移动端触屏拖动正常。

## 测试结果

本地 Chromium 自动化 18/18 通过：初始平均分、拖动转移且总额守恒、最少 ¥20 钳制、双击平分、键盘 ±¥5 / Shift ±¥20、aria 值同步、「我多付点」与发送收款汇总、HTML 演示 `split-bar-change` 事件、移动触屏拖动无溢出、`prefers-reduced-motion` 下功能正常、Muse 专区列出试验、Dot 首页正常、无控制台错误。
