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

## 正式入库技术验收 · 2026-12-23

用户明确批准将此前已完成的隔离试作补收录到 Dot 正式库。保留原日期、原作者、试作源码与既有 URL，不新增第二件当日正式创作任务。基准为已发布的 `5ae1a8d`；本体源码无改变，正式页和原试作别名的 demo.js、demo.css、embed.js、embed.css 均与该公开试作逐字节一致。此次变更只调整目录归属和经用户特批的精确名单校验。

按当前 `f62832f` 规范重新执行正式位置的八组 React/HTML、桌面/手机与两处真实独立结构测试，以及四角、49点窄栏、受控值、换图、禁用、错误/空值恢复、多实例卸载复用、特殊字符 alt。单独补测正式及原试作四个网址、唯一机器索引、45步快速反向、回调只在松手触发一次、Esc 和真正的触摸取消后恢复、键盘焦点可见；无 JS 错误。快速操作采样 52 帧，P95 16.8ms、最大16.8ms，仅代表该云端 Chromium 环境。

| 维度（按总规范原始顺序） | 原始分 | 实得 |
| --- | --- | ---: |
| 合理的交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效流畅性与连续性 | 10 / 10 / 10 / 8 / 10 | 24 |
| 内容可读性与布局适配 | 10 / 10 / 10 / 8 | 19 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程质量与复用性 | 10 / 10 | 10 |
| **总分** | **20 项原始分除以二相加** | **98 / 100** |

扣分依据：
- 动效第④项：390px 宿主中按 1% 位移连续移动时，镜面为避让真实取样点需要在不同安全位置之间重新定位，实测最大单步位置变化 126px。真实取样点、色值与回调继续准确，没有错误或动作积压，但镜面本身会瞬时换位，故扣 1 分。
- 布局第④项：极端 120px 宿主中央点无足够安全空间，镜面会降级隐藏，仅在图下显示真实 HEX 和图内定位，功能保留但不再具备完整放大镜表现，故扣 1 分。216px 及常规宽窄容器可完整显示，推荐不低于216px图像宽度。Safari、Firefox 和真实硬件触屏仍未实测。

四道否决题：①图片、位置、主题及数据可变、返回真实采样；②两种不同结构的真实宿主均运行 React 与 HTML；③仅公开接口和样式变量，无内部覆盖或额外应用包装；④core 轨道、对两库查重、独立实现均记录。全通过。

复现：`npm run build`；`CHROMIUM_BIN=/tmp/chromium python tests/chroma-loupe-review.py`、`CHROMIUM_BIN=/tmp/chromium python tests/chroma-loupe-edges.py`、`CHROMIUM_BIN=/tmp/chromium python tests/chroma-loupe-promotion.py`。前两份脚本可通过 CHROMA_ROUTE=trials/chroma-loupe 重测旧别名；正式验收脚本默认正式位置。

正式独立复审：**本体 PASS，视觉 PASS。** 审稿员复测正式 React/HTML、旧试作别名 React/HTML、正式独立 React/HTML 两结构宿主，各 1440/390 共 12 组，HTTP 200；采样与真实像素一致，镜面和标签不遮目标，交互响应、回调、深色216px高风险点及页面错误检查均通过。独立比对正式与旧别名四个构建资源 SHA256 一致，未发现新视觉阻断；维持上次审美判断。
