# Space Planner · Dot 013

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

勾选可清理项，色条原位露出斜纹，同时显示预计释放量和剩余空间。保留项始终计入用量。

**original** · 云盘空间管理、持续集成的缓存清理、多媒体编辑器的草稿存储管理。勾选或取消任意类别，点击重置还原预估。不会删除数据。

## 接入

React 和 React DOM 19.2+，保留相对路径下的 `../../shared`。演示入口见 [demo.tsx](demo.tsx)。下例使用第二套数据。

```tsx
import {SpacePlanner} from "./SpacePlanner"

<SpacePlanner
  label={"构建缓存"}
  capacity={4096}
  unit={"MB"}
  items={[{"id":"pkg","label":"历史依赖","size":1330},{"id":"logs","label":"任务日志","size":275},{"id":"prod","label":"当前发行版本","size":840,"locked":true}]}
  onChange={next => console.log(next)}
/>
```

`label` 为可见标题，`disabled` 默认 false。`capacity` 为正数，`unit` 与各项 `size` 单位相同。`items` 每项含唯一 id、label、非负 size，可传 color 和 locked。`value` / `defaultValue` 为预选清理 id 数组，默认空。`onChange` 返回候选 id 列表，绝不执行删除。`--md-series-1` 到 `--md-series-4` 可指定配色。

下载同一版本的 embed.css 和 embed.js，与下方 HTML 放在同一目录。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-space-planner data-props='{"label":"构建缓存","capacity":4096,"unit":"MB","items":[{"id":"pkg","label":"历史依赖","size":1330},{"id":"logs","label":"任务日志","size":275},{"id":"prod","label":"当前发行版本","size":840,"locked":true}]}'></md-space-planner>
<script>
  document.querySelector("md-space-planner").addEventListener("space-planner-change", e => console.log(e.detail.value))
</script>
```

事件冒泡，载荷在 `detail.value`。自定义元素注册后，`el.setProps(nextProps)` 更新完整参数，`el.props = nextProps` 重建并复位。受控模式由宿主接收变更并回写 value。

在宿主上覆盖 `--md-surface`、`--md-fg`、`--md-border`、`--md-accent`、`--md-radius`。默认底色、前景和主色为 #182235 / #f5f7fa / #79e2bf，边框为 16% 前景混合底色，圆角 16px。

## Design Review

原版 [Range Echo](../../../trials/dot-ten/range-echo/README.md) 基准 `fb8b513`，原记录和评分保存在试验目录。沿用编号、URL 和归档日期，组件用途与 API 整体更换。原版与新版留存 1440 和 360 宽首帧、过程与结束态。双选区均值改成分段容量条。斜纹保持原始参照位置，数值反馈直接对应候选项。两种业务无法使用同一数据和动作，五项体验仅比较可见设计，无法进行同任务前后评分。

- 视觉美感 · 优秀。数字先说明占用，条带保留各分类位置。
- 设计质感 · 可接受。实色与斜线配合，非颜色线索包括勾选、删除线和文字。
- 创意表现 · 优秀。把选中的区段原位换成斜纹，保持各段起点不变，直接核对哪些用量将被释放。
- 动效美感 · 可接受。勾选时实色退回左缘，反向操作从当前进度恢复。

**前后对照**　同宽页面的设计自评，未做跨任务的用户效率对比。视觉吸引力提升，色块可直接对应明细行。设计质感持平，斜纹与实心条保持共同边界。动效表现力提升，释放量由条宽变化表达。原创辨识度持平，前后对照从双窗口改为原位斜纹。交互体验提升，逐项排除时保留未选类别的参照位置。

**复测**　Edge 无头浏览器，作品库、React 详情、独立 HTML。桌面 1440、触屏模拟 360，两套数据，键盘和鼠标、减少动态效果、260px 宿主、深色变量、多实例和禁用。修正重复加载基础样式造成的底色覆盖，复测画廊与独立页面的配色及按钮尺寸。见 [交互回归](../../../tests/dot-replacements.cjs)。云盘与构建缓存两套数据分别使用 GB 和 MB。容量超限显示差额，锁定项不可清理，重置还原初值。

**四项检查**　两套数据通过，三个位置见开头，接入只需 Props 与回调，原创交互以原位斜纹预演释放空间，保留当前用量基准。对照资料见[项目说明](../../../README.md#dot-组件替换)。

按 [AGENTS.md](../../../AGENTS.md) 的 20 项顺序自评，适用范围为上述本地浏览器环境。

| 组别 | 原始分 | 实得 |
| --- | --- | --- |
| 交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 连续性 | 10 / 10 / 10 / 8 / 10 | 24 |
| 布局 | 10 / 10 / 8 / 10 | 19 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |

合计 98/100。分类数量大时重复使用颜色，需配合下方文字核对。释放量的数值即时换算，只有色条会连续过渡。

## 单独使用分段条

原面板仍负责容量计算和选择。只想显示预算或存储占比时，使用 [SegmentedMeter](SegmentedMeter.tsx)，同目录保留 meter.css 和共享样式。宿主传入 label、正数 capacity、含 id 和非负 size 的 items，可选 color 与 previewIds。斜纹表示预览中的分段，宿主在 label 中描述当前结果。没有内置复选框与业务事件。

```tsx
import { SegmentedMeter } from "./SegmentedMeter"

<SegmentedMeter label="预算已用 35%" capacity={100} items={[{id:"design",size:35}]} />
```

```html
<md-segmented-meter data-props='{"capacity":100,"label":"预算已用 35%","items":[{"id":"design","size":35}]}'></md-segmented-meter>
```

使用原有 embed.js、embed.css。对照 8bdd968，保留原面板的色块、斜纹和重置流程，已用 Edge 在桌面和触屏模拟中验证原有操作和 240px 预算栏的独立使用。
