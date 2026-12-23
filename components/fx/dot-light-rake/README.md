# Privacy Veil · Dot 009

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

用斜纹遮住联系方式。需要核对时展开全文并复制，切换窗口或按 Esc 立即收起。

**core** · 订单详情中的联系电话、工单的联系邮箱、会员中心的取件码。点击显示后可复制。仅遮挡画面，使用示例数据。

## 接入

React 和 React DOM 19.2+，保留相对路径下的 `../../shared`。演示入口见 [demo.tsx](demo.tsx)。下例使用第二套数据。

```tsx
import {PrivacyVeil} from "./PrivacyVeil"

<PrivacyVeil
  label={"项目联系邮箱"}
  text={"studio@example.com"}
  onChange={next => console.log(next)}
/>
```

`label` 为可见标题，`disabled` 默认 false。`text` 传入可查看的原文。初始隐藏，`onChange` 返回是否可见，`onCopy` 返回写入剪贴板是否成功。复制需要浏览器允许访问剪贴板。仅作视觉遮挡，数据仍在宿主内，不能用来实现权限控制。不要在静态 HTML 中嵌入真实敏感数据。

下载同一版本的 embed.css 和 embed.js，与下方 HTML 放在同一目录。

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-privacy-veil data-props='{"label":"项目联系邮箱","text":"studio@example.com"}'></md-privacy-veil>
<script>
  document.querySelector("md-privacy-veil").addEventListener("privacy-veil-change", e => console.log(e.detail.value))
</script>
```

事件冒泡，载荷在 `detail.value`。复制结果事件为 `privacy-veil-copy`。自定义元素注册后，`el.setProps(nextProps)` 更新完整参数，`el.props = nextProps` 重建并复位。

在宿主上覆盖 `--md-surface`、`--md-fg`、`--md-border`、`--md-accent`、`--md-radius`。默认底色、前景和主色为 #192923 / #f1f6e8 / #b7ef9a，边框为 16% 前景混合底色，圆角 16px。实色按钮文字可用 `--md-on-accent` 调整。

## Design Review

原版 [Light Rake](../../../trials/dot-ten/light-rake/README.md) 基准 `fb8b513`，原记录和评分保存在试验目录。沿用编号、URL 和归档日期，组件用途与 API 整体更换。原版与新版留存 1440 和 360 宽首帧、过程与结束态。保留方向性纹理，以线条密度和揭示方向代替移动光源。操作终点是可核对和复制的文字。两种业务无法使用同一数据和动作，五项体验仅比较可见设计，无法进行同任务前后评分。

- 视觉美感 · 优秀。深绿底、浅色斜纹与显示键形成明确主次。
- 设计质感 · 可接受。斜纹宽度固定，不通过遮罩长度透露字符数。
- 创意表现 · 可接受。收起时从可见内容区卸下原文。
- 动效美感 · 可接受。揭示从左到右，关闭时立即移除文字再过渡遮罩。

**前后对照**　同宽页面的设计自评，未做跨任务的用户效率对比。视觉吸引力持平，方向性高光改为渐隐斜纹。设计质感持平，文字和遮罩共用边界。动效表现力持平，纹理让位于逐字显露。原创辨识度持平，固定宽度的纹理能遮住字符长度。交互体验提升，显示、复制和收起都有明确结果。

**复测**　Edge 无头浏览器，作品库、React 详情、独立 HTML。桌面 1440、触屏模拟 360，两套数据，键盘和鼠标、减少动态效果、260px 宿主、深色变量、多实例和禁用。修正重复加载基础样式造成的底色覆盖，复测画廊与独立页面的配色及按钮尺寸。见 [交互回归](../../../tests/dot-replacements.cjs)。长邮箱在窄栏内折行。显示时才能复制，拒绝写入时可手选。Esc、窗口失焦、切页及替换原文都会关闭显示。剪贴板通过测试替身验证成功和拒绝分支，未写入系统剪贴板。

**四项检查**　两套数据通过，三个位置见开头，接入只需 Props 与回调，基础款独立编写。对照资料见[项目说明](../../../README.md#dot-组件替换)。

按 [AGENTS.md](../../../AGENTS.md) 的 20 项顺序自评，适用范围为上述本地浏览器环境。

| 组别 | 原始分 | 实得 |
| --- | --- | --- |
| 交互 | 8 / 10 / 10 / 10 / 10 / 10 | 29 |
| 连续性 | 10 / 10 / 10 / 8 / 10 | 24 |
| 布局 | 10 / 10 / 10 / 10 | 20 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |

合计 98/100。斜纹虽明确，首次需要阅读按钮才知道可显示内容。重新显示时遮罩从左缘重新揭开。

## 可选行内模式

表格中可用 `<PrivacyVeil label="电话" text={phone} inline />`，设置页可用 `<PrivacyVeil label="邮箱" text={email} inline copyable />`。HTML 的 data-props 使用相同布尔字段。行内模式保留遮挡纹理、显隐入口、辅助名称和 Esc，省略标题与外框，默认隐藏复制按钮。原卡片默认仍带复制按钮。

对照基准 8bdd968，Edge 桌面与触屏模拟中原卡片的结构、斜纹与操作顺序保留。新模式在表格和设置栏实测显隐、Esc 与复制，补齐了复制操作的无障碍名称。见 [用例](../../../tests/playground.cjs)。
