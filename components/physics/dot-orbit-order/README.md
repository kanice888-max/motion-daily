# Priority List · Dot 010

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

调整任务的处理顺序。拖动时相邻行让位并预览新序号，松手才提交整份排序。

**core** · 项目看板优先级、播客待播队列、商品详情页的图片顺序列表。拖动左侧手柄，或用右侧箭头逐行调整。拖动时按 Esc 取消。

## 接入

React 和 React DOM 19.2+，保留相对路径下的 `../../shared`。演示入口见 [demo.tsx](demo.tsx)。下例使用第二套数据。

```tsx
import {PriorityList} from "./PriorityList"

<PriorityList
  label={"播客播放队列"}
  items={[{"id":"a","label":"雨后街巷","detail":"08:23"},{"id":"b","label":"深海之声","detail":"12:56"},{"id":"c","label":"暮色","detail":"04:12"}]}
  onChange={next => console.log(next)}
/>
```

`label` 为可见标题，`disabled` 默认 false。`items` 提供唯一 id、label 和可选 detail。`value` / `defaultValue` 是 id 数组，默认沿用输入顺序，自动排除过期 id 并追加新增项。`onChange` 每次提交返回完整 id 数组。左手柄拖动，右侧按钮和上下方向键单步移动。

下载同一版本的 embed.css 和 embed.js，与下方 HTML 放在同一目录。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-priority-list data-props='{"label":"播客播放队列","items":[{"id":"a","label":"雨后街巷","detail":"08:23"},{"id":"b","label":"深海之声","detail":"12:56"},{"id":"c","label":"暮色","detail":"04:12"}]}'></md-priority-list>
<script>
  document.querySelector("md-priority-list").addEventListener("priority-list-change", e => console.log(e.detail.value))
</script>
```

事件冒泡，载荷在 `detail.value`。自定义元素注册后，`el.setProps(nextProps)` 更新完整参数，`el.props = nextProps` 重建并复位。受控模式由宿主接收变更并回写 value。

在宿主上覆盖 `--md-surface`、`--md-fg`、`--md-border`、`--md-accent`、`--md-radius`。默认底色、前景和主色为 #fffaf1 / #392719 / #9f4717，边框为 16% 前景混合底色，圆角 16px。

## Design Review

原版 [Orbit Order](../../../trials/dot-ten/orbit-order/README.md) 基准 `fb8b513`，原记录和评分保存在试验目录。沿用编号、URL 和归档日期，组件用途与 API 整体更换。原版与新版留存 1440 和 360 宽首帧、过程与结束态。环形字母改为带顺序号的任务行。保留提起和让位，去掉首尾相接的顺序歧义。同为重排，首项移至第二位可直接核对。

- 视觉美感 · 优秀。暖白纸面上的序号与任务信息分列，整行可读。
- 设计质感 · 可接受。提起时描边与阴影只加在活动行。
- 创意表现 · 可接受。拖动预览位置，下方条目先让位再提交，长标题也能排序。
- 动效美感 · 可接受。相邻行从当前偏移接续，松手回到自然文档流。

**前后对照**　同宽页面的设计自评，未做跨任务的用户效率对比。视觉吸引力持平，暖色数字替代圆环节点。设计质感持平，行被提起时出现单层投影。动效表现力提升，位置变化和提交分开反馈。原创辨识度持平，序号和拖动手柄组成统一抓取区。交互体验提升，目标位置可预览，取消不提交。

**复测**　Edge 无头浏览器，作品库、React 详情、独立 HTML。桌面 1440、触屏模拟 360，两套数据，键盘和鼠标、减少动态效果、260px 宿主、深色变量、多实例和禁用。修正重复加载基础样式造成的底色覆盖，复测画廊与独立页面的配色及按钮尺寸。见 [交互回归](../../../tests/dot-replacements.cjs)。最初靠行中心判定，长行可能越不过短行。改用移动前缘跨过相邻行中点，按下时冻结行高。取消不提交，键盘重排后恢复焦点。

**四项检查**　两套数据通过，三个位置见开头，接入只需 Props 与回调，基础款独立编写。对照资料见[项目说明](../../../README.md#dot-组件替换)。

按 [AGENTS.md](../../../AGENTS.md) 的 20 项顺序自评，适用范围为上述本地浏览器环境。

| 组别 | 原始分 | 实得 |
| --- | --- | --- |
| 交互 | 10 / 10 / 10 / 8 / 10 / 10 | 29 |
| 连续性 | 10 / 10 / 10 / 8 / 10 | 24 |
| 布局 | 10 / 10 / 10 / 10 | 20 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |

合计 98/100。非常长的队列没有跨屏自动滚动，推荐短队列，长距离可用连续方向键。快速取消时手柄需完成短暂归位，连续拖动要重新命中。
