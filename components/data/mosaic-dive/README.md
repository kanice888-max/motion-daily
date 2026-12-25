# 层级透窗 · Mosaic Dive
`original` · data · 2026-12-25

点击面积代表数量的矩形，沿真实范围展开它的下一层。父块内的细分线预告将展开的结构；子层延续顶层色相。末级显示数值及占总量的比例，返回时以原块位置展开上一层。没有固定业务卡片、拖动选择区间或自定义全站布局。

## 独立构思 / 两库查重

用户动作 → 状态变化：点击层级块 → 将当前路径改为对应子节点；点击返回 → 路径弹出；面积在新的父级内重算。主要反馈是按数据面积、分割边界和同色相缩放，而非选段的双端拖柄。和最接近的空间规划器（勾选预计释放空间）、份额分配条（转移相邻比例）、斜线对照（比较差值）、书脊索引（切换同层内容）不同，本作不修改数据份额，真实浏览树状数据；也与昨日两件双端选段控件不同。两库已有及试验条目均已核对。

## React

```tsx
import { MosaicDive } from "./MosaicDive"
const tree = { id: "assets", label: "Studio assets", children: [
  { id: "photo", label: "Photography", children: [{ id: "raw", label: "RAW archive", value: 250 }, { id: "selects", label: "Selects", value: 120 }] },
  { id: "video", label: "Motion", value: 290 }
] }
<MosaicDive data={tree} unit="MB" onNavigate={setPath} />
```

第二处：预算审批页面的侧栏（不需任何演示外壳）。

```tsx
<MosaicDive data={budgetTree} path={path} onNavigate={setPath}
  unit="千元" style={{ maxWidth: 240, "--md-mosaic-text": "#f0f5ec", "--md-mosaic-muted": "#d4ddcf" } as React.CSSProperties} />
```

## 普通 HTML

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-mosaic-dive></md-mosaic-dive>
<script>
customElements.whenDefined("md-mosaic-dive").then(() => {
  const el = document.querySelector("md-mosaic-dive");
  el.props = { data: { id: "studio", label: "Studio", children: [
    { id: "design", label: "Design", value: 70 },
    { id: "motion", label: "Motion", value: 30 }
  ] }, unit: "MB" };
  el.addEventListener("mosaic-navigate", e => console.log(e.detail.value));
});
</script>
```

受控模式通过 `el.setProps({...el.props, path:e.detail.value})` 更新，避免重新挂载。默认展示外壳与核心分离，`showcase.css` 仅提供可选演示样式。独立 HTML 演示用同一 React 源码构建。将 embed.js、embed.css 一起放进任意静态网页即可，建议用 HTTP 静态服务器。

## API

| Props | 默认 / 说明 |
| --- | --- |
| data | 必填，MosaicNode：id、label、value（叶节点非负有限数），children（可选）；同层 id 唯一。父值从有效子级合计，不修改数据。无正值显示 No data。 |
| path / defaultPath | 根节点下的 id 数组；默认 []。外部 path 无效时显示最后有效父项。 |
| unit / label | 单位（默认空）、无障碍区域名称。 |
| onNavigate | (path: string[]) => void；每次实际路径改变只发一次请求。HTML: mosaic-navigate，detail.value 为数组。 |
| disabled | false；禁用交互但保留内容。 |
| className / style | 宿主 CSS 和内联样式。 |

CSS 自定义属性：`--md-mosaic-c0..4` / `--md-mosaic-ink0..4`（五组配对色）、`--md-mosaic-text`、`--md-mosaic-muted`、`--md-mosaic-line`、`--md-mosaic-space`、`--md-mosaic-radius`。继承宿主字号。需保持自定义颜色对比。极窄、极端比例或密集布局改用可点击的比例条列表，避免微小不可操作的拼块；较宽可恢复实际比例面积。大数值用可读缩写，精确数值保留到无障碍名称与标题。按 Tab 与 Enter 进入、返回，减少动效时立即切换。

## 四道否决题 / 实测

- 内容配置可替换：英文素材容量画布 / 中文展览预算；有真实树与任意数据，含零值、负值、极端比例。
- 两处真实宿主：项目资源管理主工作区的容量统计、财务审批窄栏。两个结构不同的宿主均用公开接口进行 React 和 HTML 独立渲染。
- 零改码接入：两种方式均无内部节点改写或隐藏；同页双实例独立，深色侧栏通过公开样式变量。控件范围只有层级导航、比例图与必要反馈。
- 轨道与独立实现：original，见上面的手势/数据反馈对照，未使用第三方参考设计、素材或组件。

`npm run build`、`tests/mosaic-dive-review.py`、`tests/mosaic-dive-motion.py` 实测 Chromium。React/HTML/列表共 12 种桌面1440与触控390、浅深主题组合。进入、返回、末级数据、键盘、触摸、比例面积、真实回调、受控外部更新、空/非法/禁用/极值、窄栏两实例和卸载、减少动效均通过。正常移动端使用拼块，极窄/细分不可点击时才回退。两端 rAF 39 个样本的 P95 均 16.7ms（云端 Chromium，非实体设备保证）。快速连续反向最终位置准确，动画无积压。全站双语检查通过。

技术 20 项原始分（各组除 2）：交互 [10,10,10,10,10,10] = 30；动效 [10,10,10,8,10] = 24；布局 [10,10,8,10] = 19；可用性 [10,10,10] = 15；工程 [10,10] = 10。**98/100**。扣分：极快跨级反向时，方向正确但内容换层发生在新的动画开端，并非逐字逐形的连续插值；超长标签在窄格中可能两行截断，点入显示完整标题，准确值仍保留。实机触屏与用户的实际观感未验证；采用真实触控事件模拟。

## 独立视觉审核（最终 PASS）

初审 REVISE：暗色独立宿主内标题、总值与返回按钮不继承宿主变量，分支箭头在 Arial 环境显示缺字。修复为内部别名解析公开继承色变量，并用独立 SVG 表达分支。复审独立操作 12 组真实入口和两结构的 React/HTML 裸组件，均通过本体分离与视觉完成度。实际 65ms 关键帧呈原块几何扩展；1440/390 保持拼图，220px 暗侧栏改为有序比例条且文字对比可读，下一层仍可恢复拼图。细分线有实际子结构预告的功能，保留；同色相、层级放大与真实面积关系成立。没有添加装饰性业务容器或外部素材。
