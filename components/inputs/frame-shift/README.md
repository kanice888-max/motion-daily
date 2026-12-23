# Time Slots · Dot 003

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

按日期挑选可预约的时段。切换日期查看余量时保留已选时间，售罄的时段自动跳过。

**core** · 设计咨询的预约页、配送结算页的送达时段、门店自提时间表。先选日期，再点可用时间。键盘可用 Tab 和方向键。

## 接入

React 和 React DOM 19.2+，保留相对路径下的 `../../shared`。演示入口见 [demo.tsx](demo.tsx)。下例使用第二套数据。

```tsx
import {TimeSlots} from "./TimeSlots"

<TimeSlots
  label={"生鲜配送"}
  items={[{"id":"today","label":"今天","slots":[{"id":"pm","label":"14–16 时"},{"id":"eve","label":"18–20 时","disabled":true}]},{"id":"tomorrow","label":"明天","slots":[{"id":"am","label":"9–11 时"},{"id":"noon","label":"11–13 时"}]}]}
  onChange={next => console.log(next)}
/>
```

`label` 为可见标题，`disabled` 默认 false。`items` 按日分组。日期 id 唯一，时段 id 跨天唯一，`slots[].disabled` 表示该时段不可用。`value` 和 `defaultValue` 为时段 id，默认空串，`onChange` 返回 id。日期仅切换视图，提交与库存校验交给宿主。

下载同一版本的 embed.css 和 embed.js，与下方 HTML 放在同一目录。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-time-slots data-props='{"label":"生鲜配送","items":[{"id":"today","label":"今天","slots":[{"id":"pm","label":"14–16 时"},{"id":"eve","label":"18–20 时","disabled":true}]},{"id":"tomorrow","label":"明天","slots":[{"id":"am","label":"9–11 时"},{"id":"noon","label":"11–13 时"}]}]}'></md-time-slots>
<script>
  document.querySelector("md-time-slots").addEventListener("time-slots-change", e => console.log(e.detail.value))
</script>
```

事件冒泡，载荷在 `detail.value`。自定义元素注册后，`el.setProps(nextProps)` 更新完整参数，`el.props = nextProps` 重建并复位。受控模式由宿主接收变更并回写 value。

在宿主上覆盖 `--md-surface`、`--md-fg`、`--md-border`、`--md-accent`、`--md-radius`。默认底色、前景和主色为 #fff / #20232b / #2d51d2，边框为 16% 前景混合底色，圆角 16px。实色按钮文字可用 `--md-on-accent` 调整。

## Design Review

原版 [Frame Shift](../../../trials/dot-check-2/README.md) 基准 `fb8b513`，原记录和评分保存在试验目录。沿用编号、URL 和归档日期，组件用途与 API 整体更换。原版与新版留存 1440 和 360 宽首帧、过程与结束态。构图从画面焦点改为时间格，轮廓规整。按键边缘替代裁切线，换日和选择的状态更清楚。两种业务无法使用同一数据和动作，五项体验仅比较可见设计，无法进行同任务前后评分。

- 视觉美感 · 优秀。蓝色日期底边和实色时间键区分浏览与选择。
- 设计质感 · 可接受。浮起的选中块保留键盘外框，售罄项划线。
- 创意表现 · 可接受。换日只换时间格，底部仍显示已选日期。
- 动效美感 · 可接受。切换日程时轻推时间格，勾选直接落位。

**前后对照**　同宽页面的设计自评，未做跨任务的用户效率对比。视觉吸引力持平，蓝色选中块取代醒目的橙色焦点。设计质感持平，底边与实色键区分两层选择。动效表现力持平，整格换日与按键反馈分开。原创辨识度持平，双层状态共用同一指示色。交互体验提升，跨日浏览不丢已选时间。

**复测**　Edge 无头浏览器，作品库、React 详情、独立 HTML。桌面 1440、触屏模拟 360，两套数据，键盘和鼠标、减少动态效果、260px 宿主、深色变量、多实例和禁用。修正重复加载基础样式造成的底色覆盖，复测画廊与独立页面的配色及按钮尺寸。见 [交互回归](../../../tests/dot-replacements.cjs)。咨询预约换成配送时段后，订单选择仍跨日保留。已选项被下架时取消勾选，提示重新选择。

**四项检查**　两套数据通过，三个位置见开头，接入只需 Props 与回调，基础款独立编写。对照资料见[项目说明](../../../README.md#dot-组件替换)。

按 [AGENTS.md](../../../AGENTS.md) 的 20 项顺序自评，适用范围为上述本地浏览器环境。

| 组别 | 原始分 | 实得 |
| --- | --- | --- |
| 交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 连续性 | 10 / 10 / 10 / 8 / 10 | 24 |
| 布局 | 10 / 10 / 10 / 8 | 19 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |

合计 98/100。窄容器的日期需要横向浏览，首屏不一定能看到所有日期。切日时新时间格由初始帧进入，快速切回会重启动画。
