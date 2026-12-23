# Tideprint · 原创款 / 视觉特效

潮水退去后，细线在沙上密集并分离。我想做一张会缓慢变形的双墨色版画，而非粒子背景或散开的同心圆。两个随时间移相的压力场分别改变形状和线间距；定期强调的明亮墨线与底色同步流动。所有路径均由数学曲线独立生成，无素材或外部运行时。

## 最小调用

```tsx
import {Tideprint} from "./Tideprint"
<Tideprint fold={72} period={14} palette="midnight" />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-tideprint data-props='{"fold":72,"period":14,"palette":"midnight"}'></md-tideprint>
```

公开接口：fold 0–100（默认 72）；period 4–32 秒（默认 14）；palette midnight / paper / oxide；motion flow / still（默认 flow）；restartKey 数值变化时重播首帧。React 可提供 className / style；HTML 更新 data-props。调用元素的 replay() 可从当前配置的首帧重播，旧版重复写入同一 data-props 的用法仍兼容。视觉效果不发出业务事件；宿主负责内容、布局、文本对比和触发。可在大幅品牌入口的底层定位，或作为文章封面缩略图（独立宽度）。用 CSS 变量 --md-surface、--md-tide-ink、--md-accent、--md-radius 覆盖墨色、底色、轮廓，默认全幅无圆角。SVG 不拦截指针或阅读顺序；离屏暂停、页面隐藏暂停、减少动态效果使用确定的首帧。宿主不需覆盖私有规则。

相较 7700b32，预览切换宽度时不再重置静止画面的相位。更新力度、周期和墨色保留现有 SVG，重置会同时恢复默认相位与速度。见 [连续性测试](../../tests/continuity.cjs)。

同库查重：两库正式及试验没有同款连续轮廓线视觉循环；原 Light Rake 已替换为 Privacy Veil，Line Reveal 是文字逐行揭示，均不相同。未参考外部设计案例。技术依据：[IntersectionObserver](https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver)、[Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)。

## Design Review · 2026-12-23

规则基准 main a7a4a3a1f0c32162b4a9a64d3cb9bdd387a75fea（创意保护、视觉型等价技术检查）。仅为本次附加试验，不占正式每日名额。

- Dot 云端 Chromium / Playwright：真实 React 详情和 HTML 演示 1440、390、320 px（模拟触屏），独立真实结构的品牌 hero（850px 上限、前景标题与键盘/触屏 CTA）和文章卡片（240px、中文换行），两种接入在 1100、360px 分别实测。240px 预览截图复核三套墨色、深浅站点主题、两种独立实例与宿主变量。
- 观察初始帧、铜色连续帧、静止与重播；高折叠力度时线条会在压力脊上有意叠合，属于表现而非内容遮挡。参数改变从当前形态接续，五次快速反向最终稳定在最后的新配置；离屏停画、回到画面恢复，启用减少动态效果静止、关闭后继续。卸载一个实例不影响另一个。
- 4 秒周期采样 5 秒：297 次路径更新，P95 间隔 16.7ms，抽样点逐帧最大位移 2.22 SVG 单位；确认跨循环接缝没有骤跳。初测 560ms 时静止变形尚未完成；按实际平滑收敛至 1s 后复测，稳定无持续更新。性能仅代表本次 Chromium 环境。
- 调参实测：键盘 End 达到 fold 100 / period 32，预设、静止、重置、重播和代码同步。将当前 React 代码原样独立构建、HTML 代码放在独立网页，二者与详情页同一静止帧路径完全一致。非法 JSON 回到默认模板，未发生错误。
- `npm run build`、`CHROMIUM_BIN=/tmp/chromium python tests/tideprint-review.py` 通过；6 组真实页面 + 4 组独立宿主测试，无 pageerror 或 console error。未实测实体手机、Safari 和 Firefox；页面隐藏逻辑已实现，本次用实际离屏暂停验证等价中断。

| 技术维度 | 原始项目分数（依 AGENTS 顺序） | 实得 | 证据 |
| --- | --- | --- | --- |
| 视觉型六项 | 10/10/10/10/10/10 | 30 | 初始 37 条完整路径、配置驱动、0/100、静止与离屏、重播及重置 |
| 动效连续性 | 10/10/10/10/10 | 25 | 首帧、连续帧、4s 循环采样、快速反向与稳定收敛 |
| 布局适配 | 10/10/10/10 | 20 | 240–850px 两结构、前景可读、独立布局、无水平溢出 |
| 无障碍 | 10/10/10 | 15 | 装饰从无障碍树隐藏、宿主键盘/点击/触屏可达、静态降级 |
| 工程复用 | 10/10 | 10 | 同源独立代码复现、两实例配色与卸载隔离、构建和实测无错误 |
| 总计 | 20 项 | **100/100** | 作者技术自评，非审美评分 |

四道否决题：① 通过，0/100 强度、三配色、4/32 秒、静止/流动；② 通过，同一组件在独立 hero 前景及独立文章缩略图；③ 通过，两例 React/HTML 仅公开接口加宿主布局；④ 通过，独立数学实现、两库查重、原创轨道。保留试验状态。

审美建议（不计分）：弯折处线条骤密与少量亮墨是一张版画最有辨识度的细节；用作正文背景时适合由宿主在文字区域保留纯色或渐变遮罩。是否好看由用户决定。

并发同步：提交前更新到 main 8a8f6262cdcc6418cd06854a48596943e66b91c9，保留新增 Muse Fan Deck（扇形卡片选取，与 Tideprint 不同）。规范与共享模板未改变。
