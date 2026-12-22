# Tuck Card · Dot instance

2026-12-22：经用户确认，原隔离试验已收录到 Dot 正式实例，旧地址与源码路径保留。 [正式演示](https://kanice888-max.github.io/motion-daily/tuck-card/)。

A reversible archive gesture: directly drag a note into its pocket, then pull its exposed title tab back out. The note keeps its original dimensions, follows pointer movement continuously and settles only when the gesture crosses a threshold. A shorter drag returns to the starting position. The action button and keyboard provide equivalent controls; reduced-motion users get instant settling.

## Design research (not copied)
- [Linear — A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh): quiet, coherent visual hierarchy.
- [Apple — Motion](https://developer.apple.com/design/human-interface-guidelines/motion): motion should communicate an action, not compete with it; honor reduced motion.
- [Material Design — Applying transitions](https://m3.material.io/styles/motion/transitions/applying-transitions): shared direction and grouped movement maintain context.
The paper-and-pocket metaphor, visual assets (CSS and inline SVG), layout and implementation are newly created for this experiment.

## Design Review · revised trial

- 原版问题：点击按钮只观看动效，卡片缩成 64%、标题被截断，状态变化导致外框跳宽。
- 改进：使纸卡成为直接拖拽对象；归档阈值前可返回，超过阈值时槽口提示释放。移除缩放，以真实遮挡实现收纳；露出完整标题作为拉出手柄。固定外框、按钮与视觉区域尺寸。归档后以简洁状态和数量反馈替代空白。键盘可在纸卡聚焦时用上下方向键、Enter/Space，另有 Archive / Restore 按钮。
- 实际 Review：桌面截图逐一检查初始、中途与完成画面；标题露出完整，卡片没有穿过口袋底部。三种尺寸实测拖入、短拖取消、拉出、快速点击和减少动态效果，无外框尺寸漂移。实际触屏拖入、拉出也通过。普通 HTML 复用同一组件。
- 该组件展示可逆归档动作，不提供真实持久化存储。

## React
```tsx
import { TuckCard } from "./trials/dot-check/TuckCard"
<TuckCard title="Field notes" onChange={archived => console.log(archived)} />
```

## Plain HTML
Use the same component as a custom element, with no framework in the host page. Optional `archived` attribute sets initial state; `title`, `description` customize copy.
```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-tuck-card title="Field notes"></md-tuck-card>
```
Listen for `tuck-change` (detail: `{archived: boolean}`). Both bundled entries reuse TuckCard. There are no external fonts, images, network calls, storage or analytics. This is a front-end state demo, not a persistent archive API.

Run `npm ci`, `npm run build`, then serve `dist`. Isolated output: `dist/trials/dot-check/`; standalone custom-element page: `demo.html`. No catalog entry or official publication count.

## Browser smoke test
With Python Playwright and its Chromium installed, serve the site (e.g. `python -m http.server 8766 --directory dist`), then run `python trials/dot-check/smoke.py http://127.0.0.1:8766`. Optionally set CHROMIUM_BIN to a local compatible Chromium executable. Checks both entry points at 1280, 390 and 320 px: keyboard, rapid reversal, custom-element events, archived geometry, reduced motion, layout, console errors and original Crest routes. The shared `tests/trial-review.py` also measures pointer-driven travel, threshold and fixed geometry in both states.


### 2026-12-22 · design.md 视觉改版
- **设计取舍**：对照首页 Peel Ticket 的独立纸艺轮廓、Gear Dial 的表面分层。比较横向信封与竖向档案夹；后者保留完整标题和实际下拉行程，更适合复原。一眼看到白纸便签、橙色抓手和钴蓝档案夹，而不是通用外框。参考 [Apple HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion) 的直接反馈原则。
- **实际差距**：旧版约 265px 缩略图中外框、假占位线、顶部状态与底部按钮抢走了纸张的主次；改版第一轮桌面中连续反向拖动仍可能触发文本原生选择，且便签留白偏多。
- **修改与复测**：移除外框与重复参数，将档案夹本身作为明确的 Archive/Restore 替代操作入口。放大真实描述，橙色抓手位于完整露出的标题栏。拖动距离控制纸张接触阴影，档案夹在正确阈值出现细亮边；纸张不缩放。禁止原生选字与拖文本，重复/反向拖仍从当前位置动作。长标题允许两行，长描述保留完整辅助名称且按便签预览行数截断；空标题和空内容有真实空状态。
- **验收范围**：真实默认态按比例缩小与首页四样例并排看；实际桌面 1440、移动390及320，React、HTML 独立演示、Docs 作品库及无站点样式的普通网页嵌入；指针连续反向、短拖恢复、归档阈值、状态恢复、实际触屏、键盘、主题和减少动态。未测试其他浏览器或物理设备，归档仍为示例状态，不提供持久化。

回归：[`tests/design-002-005.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-002-005.py)。


### 新版 design.md 复审 · 独立物件气质
- **设计取舍**：目标是手指抓住纸质便签并放入档案袋。第一眼看见暖白纸张和红棕档案夹，黄铜色抓手提示抓取位置。横向档案夹保持纸张滑入时的遮挡关系；不再以站点钴蓝为统一视觉语言。
- **实际差距与修正**：上一版蓝色档案夹与 Sweep 的蓝色键阵过于相似，材质像数码面板；改用纸色、红棕皮纸感、接触阴影和折边，保留归档阈值亮边、读数与操作逻辑。独立容器 560、440、439、320、260px 中分别检查实际轮廓，不拉伸纸张或遮住手柄。React/HTML、触屏与键盘回归通过。

复测：[`tests/design-container-smoke.py`](https://github.com/kanice888-max/motion-daily/blob/main/tests/design-container-smoke.py)。实际使用 Chromium；其他浏览器和物理设备未验证。
