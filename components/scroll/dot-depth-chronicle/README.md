# Section Reader · Dot 011

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

长说明放在有限高度内，滚动时同步章节与阅读进度。直接点章节跳读，无需来回翻找。

**core** · 展览购票须知、购物订单退换说明、软件更新记录。点章节标题或在正文内滚动。点击右上角百分比回到开头。

## 接入

React 和 React DOM 19.2+，保留相对路径下的 `../../shared`。演示入口见 [demo.tsx](demo.tsx)。下例使用第二套数据。

```tsx
import {SectionReader} from "./SectionReader"

<SectionReader
  label={"退换货说明"}
  items={[{"id":"apply","title":"提交申请","text":"在订单详情中选择要退回的商品和数量，填写原因。若有破损，请附上外包装和商品照片。"},{"id":"ship","title":"寄回商品","text":"请使用申请详情中显示的地址寄回商品，并在订单页填写运单号。请保留快递底单。"}]}
  onChange={next => console.log(next)}
/>
```

`label` 为可见标题，`disabled` 默认 false。`items` 提供 id、title、text，文本按换行符分段。`onChange` 返回当前章节 id。传入新的内容会从首节重新阅读。`--md-reader-height` 默认 232px。

下载同一版本的 embed.css 和 embed.js，与下方 HTML 放在同一目录。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-section-reader data-props='{"label":"退换货说明","items":[{"id":"apply","title":"提交申请","text":"在订单详情中选择要退回的商品和数量，填写原因。若有破损，请附上外包装和商品照片。"},{"id":"ship","title":"寄回商品","text":"请使用申请详情中显示的地址寄回商品，并在订单页填写运单号。请保留快递底单。"}]}'></md-section-reader>
<script>
  document.querySelector("md-section-reader").addEventListener("section-reader-change", e => console.log(e.detail.value))
</script>
```

事件冒泡，载荷在 `detail.value`。自定义元素注册后，`el.setProps(nextProps)` 更新完整参数，`el.props = nextProps` 重建并复位。

在宿主上覆盖 `--md-surface`、`--md-fg`、`--md-border`、`--md-accent`、`--md-radius`。默认底色、前景和主色为 #fcfcfa / #20232b / #36519d，边框为 16% 前景混合底色，圆角 16px。

## Design Review

原版 [Milestone Rail](../../../trials/dot-ten/depth-chronicle/README.md) 基准 `fb8b513`，原记录和评分保存在试验目录。沿用编号、URL 和归档日期，组件用途与 API 整体更换。原版与新版留存 1440 和 360 宽首帧、过程与结束态。等宽横向阶段卡改为纵向正文。顶部进度随真实阅读位置变化，长文不再藏在相邻卡内。两种业务无法使用同一数据和动作，五项体验仅比较可见设计，无法进行同任务前后评分。

- 视觉美感 · 优秀。章节编号与正文有层次，阅读进度靠近返回入口。
- 设计质感 · 可接受。短横线跟随真实滚动距离，正文保持原生选择与滚动。
- 创意表现 · 可接受。头部百分比兼作返回入口，手动滚动可接管跳转。
- 动效美感 · 可接受。跳读时目标保持高亮，忽略途经的章节。

**前后对照**　同宽页面的设计自评，未做跨任务的用户效率对比。视觉吸引力持平，标题前的章节号延续数字焦点。设计质感持平，细横线不遮正文。动效表现力持平，翻页位移改为实际滚动比例。原创辨识度持平，进度与回顶共用入口。交互体验提升，章节名直接代替编号按钮。

**复测**　Edge 无头浏览器，作品库、React 详情、独立 HTML。桌面 1440、触屏模拟 360，两套数据，键盘和鼠标、减少动态效果、260px 宿主、深色变量、多实例和禁用。修正重复加载基础样式造成的底色覆盖，复测画廊与独立页面的配色及按钮尺寸。见 [交互回归](../../../tests/dot-replacements.cjs)。导览换成退换货说明，点末节与回到开头均同步高亮和进度。最后一节较短时保留一个阅读窗口高度，使标题仍能对齐顶部。

**四项检查**　两套数据通过，三个位置见开头，接入只需 Props 与回调，基础款独立编写。对照资料见[项目说明](../../../README.md#dot-组件替换)。

按 [AGENTS.md](../../../AGENTS.md) 的 20 项顺序自评，适用范围为上述本地浏览器环境。

| 组别 | 原始分 | 实得 |
| --- | --- | --- |
| 交互 | 8 / 10 / 10 / 10 / 10 / 10 | 29 |
| 连续性 | 10 / 8 / 10 / 10 / 10 | 24 |
| 布局 | 10 / 10 / 10 / 10 | 20 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |

合计 98/100。进度百分比兼作回顶按钮，第一次使用时向上图标提示较弱。原生滚动的节奏由浏览器控制，短距离跳转速度不完全一致。
