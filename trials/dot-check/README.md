# Tuck Card · isolated Dot trial

A reversible archive gesture: rather than disappearing or opening a toast, the same record visibly settles into a pocket and can be restored without a time limit. CSS transforms can reverse in flight, preserving spatial continuity. The action button remains in place, keyboard accessible; reduced-motion users get an instant state change.

## Design research (not copied)
- [Linear — A calmer interface for a product in motion](https://linear.app/now/behind-the-latest-design-refresh): quiet, coherent visual hierarchy.
- [Apple — Motion](https://developer.apple.com/design/human-interface-guidelines/motion): motion should communicate an action, not compete with it; honor reduced motion.
- [Material Design — Applying transitions](https://m3.material.io/styles/motion/transitions/applying-transitions): shared direction and grouped movement maintain context.
The paper-and-pocket metaphor, visual assets (CSS and inline SVG), layout and implementation are newly created for this experiment.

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
With Python Playwright and its Chromium installed, serve the site (e.g. `python -m http.server 8766 --directory dist`), then run `python trials/dot-check/smoke.py http://127.0.0.1:8766`. Optionally set CHROMIUM_BIN to a local compatible Chromium executable. Checks both entry points at 1280, 390 and 320 px: keyboard, rapid reversal, custom-element events, archived geometry, reduced motion, layout, console errors and original Crest routes.
