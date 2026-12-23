# Pleat Split · original

可摘取的双栏布局原语，唯一自带视觉是薄折褶分隔条与抓手。左右两列都是真实任意内容槽；拖动直接改变实际宽度。没有默认卡片背景、外层 padding、业务图文、示例比例读数或重置按钮。与 Bow Seam 的重叠图像对比及 Muse Split Bar 的金额分配不同。旧 Vector Pad 已退役，保留原试作 URL 和 Git 历史。

## 最小调用

```tsx
import {PleatSplit} from "./PleatSplit"
<PleatSplit
  leftContent={<textarea />}
  rightContent={<article>任意应用内容</article>}
  value={ratio}
  onChange={setRatio}
  style={{height:180}}
/>
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-pleat-split data-props='{"defaultValue":44,"style":{"height":180}}'>
  <textarea slot="left">用户输入</textarea>
  <article slot="right">任意原生 DOM 内容</article>
</md-pleat-split>
<script>
document.querySelector("md-pleat-split").addEventListener("pleat-change", e => {
  console.log(e.detail.value)
})
</script>
```

React leftContent/rightContent 接受任意 ReactNode；HTML 两个命名内容槽接收原生 DOM 节点（保留节点身份、输入状态和事件监听）。不强制内容类型、文字样式或主题。分隔条占独立44px命中列，实际折褶默认14px，拖动展开至25px；ratio 按除去分隔条后的可用宽度计算。min 可调，极窄容器自动约束比例（至42:58），内容独立滚动。宿主任意设定高度与背景；控件本身仅保留必要44px操作最小高度。公开 label、value/defaultValue、disabled、onChange；HTML setProps(next) 更新、pleat-change 回调；方向键、Home/End 可操作。以公开 value 复位，不附带重置按钮。CSS 变量 --md-surface、--md-fg、--md-accent、--md-border 控制分隔条。

## Design Review · 2026-12-23

基准 f2ac2a1，原版绑定图文面板且默认比例栏/重置按钮，被用户指出混淆控件本体与应用示例。现将图文完全移出演示本体；原先的 left/right 业务数据接口属隔离试作历史，改用真正的内容槽。

- 技术验收 8 组：1440/390px React/HTML、1080px 独立内容宿主与 260px 侧栏，真实拉宽、极值、键盘、回调、替换数据及主题。额外模拟真实触摸拖动、240px 两种格式极值、快速反向、pointercancel、受控与禁用、空槽、多实例及卸载。
- 裸控件 4 组：1080/390px 独立 React/HTML，任意输入框、按钮、文章、窄侧栏直接嵌入，实际业务按钮事件与编辑值始终保留。HTML 外部原生节点在公开 setProps 和复位后身份不变，原监听及状态继续有效；无需私有代码/样式。无默认示例按钮或业务场景。
- 20 项技术原始分：交互 10/10/10/10/10/10→30；动效 10/8/10/10/10→24；布局 10/10/10/8→19；无障碍 10/10/10→15；工程 10/10→10。98/100；未做逐帧性能剖析，最窄240px内容仍需纵向折行或滚动。未实测 Safari、Firefox 或真实手机。此为技术自验，不等于审美评分。
- 四道否决题：内容与配置可换；两种结构实际嵌入；零改源码，两格式公开内容槽；库内查重，独立制作。此次仍为隔离试作，不进入正式目录。
- 复现：npm run build；ONLY=vector-pad CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py；CHROMIUM_BIN=/tmp/chromium python tests/dec23-three-states.py；CHROMIUM_BIN=/tmp/chromium python tests/bare-controls.py。

独立审稿员结论：**本体与演示分离 PASS；视觉完成度 PASS。** 独立 1440/390px React/HTML 宿主实际插入后，修复高度继承，四组 240px 高宿主均呈现 238px 内部高度（含边框差）；拖动后真实输入值与原 DOM 节点保留。去掉薄褶纹会失去两块内容的联结表现；去掉把手会弱化操作识别。两者保留，其他应用包装全部移出。极窄栏位由宿主提供可换行/滚动内容。
