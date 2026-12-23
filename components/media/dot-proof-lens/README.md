# Image Drop · Dot 008

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

选取单张图片，在本地检查格式、体积和解码结果。可预览、替换或移除，校验失败时保留原图。

**core** · 文章编辑器的封面字段、售后工单的凭证附件、账号设置的头像选择。拖入图片或点击选择文件。演示只在本机预览，不上传。

## 接入

React 和 React DOM 19.2+，保留相对路径下的 `../../shared`。演示入口见 [demo.tsx](demo.tsx)。下例使用第二套数据。

```tsx
import {ImageDrop} from "./ImageDrop"

<ImageDrop
  label={"售后凭证"}
  maxBytes={2097152}
  onChange={next => console.log(next)}
/>
```

`label` 为可见标题，`disabled` 默认 false。`maxBytes` 默认 5242880。`value` / `defaultValue` 接收 File 或 null，默认 null。`onChange` 返回本地文件或 null，`onError` 返回原因字符串。HTML 的 File 通过属性对象传入，不能序列化为 JSON。上传、持久化和服务器校验由宿主实现。

下载同一版本的 embed.css 和 embed.js，与下方 HTML 放在同一目录。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-image-drop data-props='{"label":"售后凭证","maxBytes":2097152}'></md-image-drop>
<script>
  document.querySelector("md-image-drop").addEventListener("image-drop-change", e => console.log(e.detail.value))
</script>
```

事件冒泡，载荷在 `detail.value`。错误事件为 `image-drop-error`。自定义元素注册后，`el.setProps(nextProps)` 更新完整参数，`el.props = nextProps` 重建并复位。受控模式由宿主接收变更并回写 value。

在宿主上覆盖 `--md-surface`、`--md-fg`、`--md-border`、`--md-accent`、`--md-radius`。默认底色、前景和主色为 #fff / #20232b / #176550，边框为 16% 前景混合底色，圆角 16px。报错色可用 `--md-error` 调整。

## Design Review

原版 [Proof Lens](../../../trials/dot-ten/proof-lens/README.md) 基准 `fb8b513`，原记录和评分保存在试验目录。沿用编号、URL 和归档日期，组件用途与 API 整体更换。原版与新版留存 1440 和 360 宽首帧、过程与结束态。静态插画改为文件纸片，拖入时纸片合拢。原来只能对照预设图像，现在能交付一个通过校验的 File。两种业务无法使用同一数据和动作，五项体验仅比较可见设计，无法进行同任务前后评分。

- 视觉美感 · 优秀。三张错位纸片把视线引向上传箭头。
- 设计质感 · 可接受。拖入时收拢，选中后以原比例显示预览。
- 创意表现 · 可接受。错误恢复保留已有选择，支持再次选同一文件。
- 动效美感 · 可接受。图标收拢和预览淡入只发生在选图区域。

**前后对照**　同宽页面的设计自评，未做跨任务的用户效率对比。视觉吸引力持平，三张错位纸片替代静物画。设计质感持平，边缘投影体现纸片间距。动效表现力持平，悬停收拢给拖放定位。原创辨识度持平，收拢后中心箭头仍可见。交互体验提升，能够校验并移除自己的文件。

**复测**　Edge 无头浏览器，作品库、React 详情、独立 HTML。桌面 1440、触屏模拟 360，两套数据，键盘和鼠标、减少动态效果、260px 宿主、深色变量、多实例和禁用。修正重复加载基础样式造成的底色覆盖，复测画廊与独立页面的配色及按钮尺寸。见 [交互回归](../../../tests/dot-replacements.cjs)。曾在移除时残留一帧旧图。改为根据文件状态立即卸下图片并释放对象 URL。实测损坏图片不会覆盖已选图片。

**四项检查**　两套数据通过，三个位置见开头，接入只需 Props 与回调，基础款独立编写。对照资料见[项目说明](../../../README.md#dot-组件替换)。

按 [AGENTS.md](../../../AGENTS.md) 的 20 项顺序自评，适用范围为上述本地浏览器环境。

| 组别 | 原始分 | 实得 |
| --- | --- | --- |
| 交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 连续性 | 10 / 10 / 10 / 8 / 10 | 24 |
| 布局 | 10 / 10 / 8 / 10 | 19 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |

合计 98/100。换成长文件名会增加一行高度。替换文件会重新进入预览淡入过程。
