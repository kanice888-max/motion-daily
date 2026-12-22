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
