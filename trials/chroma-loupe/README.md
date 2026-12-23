# Chroma Loupe · core

从真实图片中选取可直接用于设计的像素颜色。图片中十字为真实采样位置，邻近 7×7 个像素放大为圆形镜面，中心明确标出取样像素。拖动时实时预览色块与 HEX，松手才提交；箭头以原图像素为步长微调，Shift 步进 12 像素，Enter 提交，Esc 或触摸取消恢复。

## 最小调用

```tsx
import {ChromaLoupe} from "./ChromaLoupe"
<ChromaLoupe src={photo} alt="Product photo" onChange={sample => setColor(sample.hex)} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-chroma-loupe data-props='{"src":"./photo.webp","alt":"Product photo"}'></md-chroma-loupe>
```

HTML 接收 `color-change`，事件 detail.value 是 `{x,y,hex,pixelX,pixelY}`；组件的 `value` 是受控归一化位置，未传则采用 `defaultPoint`（默认 .55,.62）。图片 src/alt 由宿主提供，图片需要同源或允许 CORS 读取像素。失败时显示真实错误，不伪造取样。宿主承担外部尺寸、用途、后续保存和反馈。核心不带标题、业务按钮或额外卡片。

样式变量：--md-radius、--md-ring、--md-ink、--md-surface、--md-focus、--md-pill、--md-fg、--md-shadow。React 与 HTML 同源，依赖 React/React DOM，无外部动效依赖。

## 设计意图
浏览用户指定 Godly 与 It's Nice That 的近期内容，抽象方向为克制留白、清晰的形态对比和大胆但集中于主体的色彩，非复刻任何案例。独立从设计工作中常见的真实图片取色需求出发。库内 Crop Gate 关注裁切，Image Drop 关注输入与校验，Bow Seam 关注对比，Lane Scrub 关注媒体进度；本作返回真实图像像素的 HEX 和坐标，无复用他作机制。

## Design Review · 2026-12-23

规则基准：`f62832f`。本次额外隔离试作，不新增正式名额，按试作实测档记录，不虚设全量分数。

- **双格式及真实布局：** Chromium / Playwright，1440 与 390px，库内 React、普通 HTML，以及独立 React 和独立 HTML 页面（两例包含主图片区和 240px 深色窄栏）。八组通过。宿主仅传公开参数和 CSS 变量，无需隐藏内部节点。
- **内容与数据：** 共享图库柑橘、港湾与冲浪图；真实图像解码，以浏览器 canvas 像素为基准校验显示 HEX 和提交值，7×7 邻域真实显示、边缘重复最近像素。四角、归一化越界钳制、源图切换与错误恢复、受控位置、禁用、特殊字符 alt 和空图实测通过。源图必须可读取像素，跨域且不允许 CORS 不可用于取色。
- **操作：** 鼠标拖动与反向、实际触屏拖动、按方向键、Shift、Esc、Enter；释放才触发 `color-change` / onChange。缩减动效后镜面立即响应，无动画积压。独立实例的颜色和状态隔离，移除后重新挂载成功；没有持续动画帧/计时器，ResizeObserver 和 blur 监听在卸载时清理。无页面 JS 错误。
- **复现：** `npm run build`，`CHROMIUM_BIN=/tmp/chromium python tests/chroma-loupe-review.py`，随后 `CHROMIUM_BIN=/tmp/chromium python tests/chroma-loupe-edges.py`。测试脚本在 dist 临时生成两种独立宿主，不进入组件正式页面。未验证 Safari、Firefox 或所有超宽高比图像；极小图像需由宿主提供充分触控空间。图片为共享图库的生成摄影素材，不是实拍。

### 独立视觉审核与复测

首轮独立审核：本体与演示分离 PASS，视觉完成度 REVISE。216px 图像的 HEX 标签遮住定位中心，中下区域 21 个位置均重现。修复采用真实目标排斥区，搜索镜面与标签的左右/上下组合，保留目标周围 16px 安全区；窄幅必要时缩小镜，极小宿主无法安全容纳时只保留图下读数和真实定位点。制作人复测 49 个密集点无镜面或标签遮挡。

最终独立复审：**本体与演示分离 PASS；视觉完成度 PASS。** 真实操作八组（React / HTML，1440/390px、站点及两种独立布局），逐像素采样核对、拖动与取消、键盘、两张图、减少动效、深浅色均通过。216px 深色侧栏 React/HTML 各实际触摸复测旧 21 个高风险点（0 遮挡、0 坐标误差）；连续拖至四角共八次均精确落点且镜与读数不遮目标。反事实比较：删去外圆环只剩中心十字会降低照片细节里的识别性；移除 HEX 旁的实际色样会降低对照能力，保留二者。镜心和两重描边说明真正的采样像素，非装饰。没有发现新阻断，准予试作发布。未修改正式 catalog。
