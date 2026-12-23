# Route Fork

A compact native single-choice group with a live branching route. The selected destination is always indicated by the radio and an uninterrupted line from the common origin. Choose a different destination and the same line bends toward it, starting from the current animated position rather than replaying an entrance animation. No simulated network activity or business state is included.

**Track:** core / 按钮与输入. This is intentionally a practical radio-group variant rather than a claim of a new primitive. It is independently implemented; the branch map expresses mutually exclusive destination choices.

## React + TypeScript

```tsx
import { useState } from "react"
import { RouteFork, type RouteOption } from "./RouteFork"

const delivery: RouteOption[] = [
  { id: "standard", label: "Standard", detail: "3–5 business days · Free" },
  { id: "express", label: "Express", detail: "Next business day · $12" },
  { id: "pickup", label: "Collect in store", detail: "Ready within 2 hours" },
]

function Delivery() {
  const [route, setRoute] = useState<string | null>("express")
  return <RouteFork label="Delivery method" items={delivery}
    value={route} onChange={setRoute} />
}

const environments: RouteOption[] = [
  { id: "dev", label: "Development", detail: "Only your team" },
  { id: "preview", label: "Preview", detail: "Shareable preview URL" },
  { id: "production", label: "Production", detail: "Public release", disabled: true },
]
const Example = () => <RouteFork label="Publish environment" items={environments}
  defaultValue="dev" onChange={console.log} />
```

React 19+ project; no animation library. Import the component and its adjacent CSS. `items` use unique, nonempty IDs; undefined `defaultValue` selects the first enabled option. Pass `null` to explicitly reset a controlled selection. An externally set invalid ID shows no selection without silently firing a business callback. A selected route that becomes disabled remains visibly selected until the host changes it.

| Prop | Meaning |
| --- | --- |
| label | Accessible group name and visible legend |
| items | `{id,label,detail?,disabled?}[]` |
| value / defaultValue | Controlled or initial ID, or null |
| onChange | One selected ID per actual user change |
| disabled | Disables the entire group |
| name | Optional native form field name; default instance-unique |
| emptyLabel | Defaults to “No available routes” |
| error | Optional host-provided error text |

## Plain HTML

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/route-fork/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/route-fork/embed.js"></script>
<md-route-fork id="delivery"
  data-props='{"label":"Delivery method","items":[{"id":"standard","label":"Standard","detail":"3–5 business days · Free"},{"id":"express","label":"Express","detail":"Next business day · $12"},{"id":"pickup","label":"Collect in store","detail":"Ready within 2 hours"}],"defaultValue":"express"}'>
</md-route-fork>
<script>
customElements.whenDefined("md-route-fork").then(() => {
  const el = document.getElementById("delivery")
  el.addEventListener("route-change", e => console.log(e.detail.value))
})
</script>
```

The exact same React component ships in the self-contained script. After registration,
use `el.props = {label,items,defaultValue}` to replace the data/reset the instance, or
`el.setProps({...el.props,value:"preview"})` to update a controlled value without remounting;
`value` and `disabled` HTML attributes are also supported. Subscribe to `route-change`
(delegated event, `detail.value` is the selected ID). For a controlled example, adopt
the requested ID explicitly in your listener. Remove the element to dispose of the React
root, ResizeObserver and pending animation frame. The generated `demo.html` works with the
adjacent `embed.js` and `embed.css` via a static server.

Skin at a wrapper: `--md-surface`, `--md-fg`, `--md-border`, `--md-accent`, `--md-radius`.
The host owns contrast of custom values; defaults are warm white and forest green.
No global selectors except the scoped component prefix.

## Research and design judgment · 2026-12-23

- [Trionn studio's own Codrops technical case study, 2026-07-15](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/): shared animation state can unify multiple triggers. Here a single active endpoint and a real selected value keep visual motion independent of the underlying form state; no copied code.
- [Animate UI Radio Group](https://animate-ui.com/docs/primitives/radix-ui/radio-group): accessibility and exclusive selection baseline; keep native radio behavior.
- [Motion-Primitives Animated Background](https://motion-primitives.com/docs/animated-background): movable selection highlight; Route Fork uses an actual branching connector instead of sliding a shared background.
- [Magic UI Animated Beam](https://magicui.design/docs/components/animated-beam): connected nodes as a visual model; unlike an ornamental looping beam, here one stable line identifies the chosen form value.
- [Cult UI component list](https://www.cult-ui.com/docs/components/dynamic-island): Halo Segmented and Direction Aware Tabs identify comparable selection interactions.
- [React Bits changelog](https://www.reactbits.dev/get-started/changelog), particularly Agent Relay (2026-12-13) and Gooey Nav (2026-10-10): routing and active-indicator alternatives. This is a native radio group, not a workflow execution diagram or gooey navigation.
- [Fancy Components Elastic Line](https://www.fancycomponents.dev/docs/components/physics/elastic-line): responsive SVG curve; our endpoints are real options and changes are committed immediately, not cursor proximity.

The other libraries are living documentation and do not all identify publication dates.
The closest repository precedents are Rail Atlas (navigation), Sweep Select (multi-choice)
and Spine Index (fish-eye navigation); Route Fork is one exclusive form choice with consequences.

Three plausible real product slots (not claims that these services use this component):
1. [Shopify delivery checkout](https://help.shopify.com/en/manual/fulfillment/setup/delivery-methods/pickup-in-store): one shipment or pickup method per fulfillment group, with cost/arrival detail.
2. [Vercel environment selection](https://vercel.com/docs/deployments/environments): choose a deployment environment, with restricted routes disabled.
3. [Linear project notification configuration](https://linear.app/docs/project-notifications): choose a single Slack destination for project notifications, with channel visibility detail.

## Design Review

Rules baseline: main `d128a4607df6d3d9b34cbccadd9bc038c4f62b25` AGENTS.md/design.md, reviewed 2026-12-23.
Actual Chromium/Playwright browser review with screenshots (not a render mock).
Two initial compositions: detached branch endpoints and integrated endpoints ending
at the radio leading edge. The detached version looked like two unrelated controls.
The integrated version makes the selection and its destination read as a single route.
During the first integration pass, expanding an in-flow SVG created layout/ResizeObserver
feedback; switching to a content-height absolute SVG and fixed grid column eliminated the
growth. Desktop and 320px screenshots, intermediate bend and both datasets were retested.
No animation is scheduled at rest; interruption cancels the previous frame and begins from
the displayed point. A temporarily intermediate endpoint is intentional; the actual radio
updates immediately.

### Quantitative review (raw 10/8/5/0, each group divided by 2)

| Group | Raw item scores in AGENTS order | Subtotal | Evidence / deductions |
| --- | --- | ---: | --- |
| Interaction | 10,10,10,10,10,10 | 30/30 | Native click and keyboard, controlled and uncontrolled, callback verified once per change; disabled/empty/host error; latest value wins on rapid input |
| Motion continuity | 10,10,10,8,10 | 24/25 | 260ms bend from current endpoint, screenshot mid-flight and settled endpoint; abrupt reversal can make the active route briefly float between endpoints even though radio is correct |
| Layout | 10,10,10,10 | 20/20 | 1440/390/320, independent 260px bilingual long data wrap; rail matches measured rows |
| Accessibility | 10,10,10 | 15/15 | Visible focus, keyboard and actual touch, native radio name/state, reduced motion snaps without waiting |
| Engineering | 10,8 | 9/10 | Build and six real page/device combinations, plain two-instance HTML isolation and cleanup; HTML property interface must wait for registration (documented), no pre-upgrade assignment support |
| **Total** | | **98/100** | Self-review, not user approval |

### Four separate design judgments (not scored)

- Visual — **优秀**: a quiet branching map beside a readable set of destination names; active forest-green line and aligned marker lead the eye, without headline-sized decorative labels.
- Craft — **优秀**: actual measured row centers align connectors and radio edges; selected surface and fine inactive lines maintain hierarchy, including narrow dark host.
- Creativity — **可接受**: familiar single choice reinterpreted as a route rather than claiming novel radio semantics. The drawing is useful for a destination choice; ordinary settings may be better with an unadorned radio.
- Motion aesthetics — **优秀**: the same branch bends toward the new radio, no looping or theatrical bounce. Endpoint settles exactly, preserving the route metaphor; rapid reversals remain responsive.

Four vetoes: pass — entirely different delivery and deployment data both work; three
specific slots above; controlled and uncontrolled data/callback interfaces require zero
source changes; core independently written with native semantics and purpose-related motion.
Actual browser test `tests/route-fork-review.py`: React and HTML, 1440/390/320, two
datasets, 260px host, keyboard, mouse, mobile touch, reduced motion, two native HTML
instances, external/disabled/empty/error, host-style isolation and unmount during motion.
Additional controlled React host test verified external value, null reset, callback count,
empty error, disabled and removal during animation. All test cases passed; no page errors.
The tests are Chromium-based, not a full Safari/Firefox or physical-device matrix.
