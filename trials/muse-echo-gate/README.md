# Echo Gate

React 源码使用 [Lucide](https://lucide.dev/guide/react) 图标，接入时运行 `npm install lucide-react`。HTML 嵌入包已包含所需图标。

不可逆操作不点「确定」，而是回敲系统给出的一段节奏：节奏对了才放行。

## 创意与交互

确认弹窗用久了会被肌肉记忆秒点，保护作用随之消失。Echo Gate 把确认换成一次「回声」：系统先在五线谱式的时间轴上打出四拍节奏（每轮换一段），用户要在敲击区原样敲回来。判定看的是拍与拍之间的间隔误差，容差取 `max(190ms, 间隔的 38%)`；敲对了显示准确度并放行，敲错了卡片抖动、错误拍点标红并拦截。误触点一下过不了，闭着眼睛连点也过不了，因为每轮节奏都不同。

- 点「播放节奏」听四拍，播放期间的敲击会被忽略；轮到你时敲击区边框变琥珀色。
- 每次敲击在时间轴上留下一道珊瑚色标记，可以直观看到自己敲早了还是敲晚了。
- 键盘：聚焦敲击区后用空格或回车敲拍。
- 无障碍替代：底部「长按 1.2 秒确认」给敲不准节奏的用户留一条同样需要主动意图的路径。
- 6 秒内没敲完视为失败；`prefers-reduced-motion` 下去掉抖动与涟漪，节奏判定不变。

## 来源与启发

只取原则，不复制成品、素材或代码。

- TapSongs（UIST 2009）：用敲击节奏本身做身份验证，证明人能可靠复现短节奏、旁人难以模仿。http://dl.acm.org/doi/10.1145/1622176.1622194
- 确认弹窗的滥用问题：例行确认会训练用户不看就点，危险确认应要求「平时不会做的动作」。https://e-idos.com/blog/confirm-undo-or-warn

## API

```tsx
import {EchoGate} from "./EchoGate"

<EchoGate
  actionLabel="永久删除相册"
  targetLabel="「海岸」· 128 张照片，删除后无法恢复"
  onConfirm={r => console.log(r)} // {accuracy, attempts, method: "rhythm" | "hold"}
  onFail={attempts => console.log(attempts)}
/>
```

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `actionLabel` | `string` | `"永久删除相册"` | 不可逆操作名称 |
| `targetLabel` | `string` | `"「海岸」· 128 张照片，删除后无法恢复"` | 操作对象与后果 |
| `pattern` | `number[]` | 四段预设轮换 | 各拍相对第一拍的毫秒偏移，至少 3 拍 |
| `onConfirm` | `(result) => void` | — | 放行回调，含准确度、尝试次数、方式 |
| `onFail` | `(attempts) => void` | — | 节奏未对上时回调 |

普通 HTML：

```html
<md-muse-echo-gate action-label="永久删除相册"></md-muse-echo-gate>
<script>
  document.addEventListener("echo-gate-confirm", e => console.log(e.detail))
  document.addEventListener("echo-gate-fail", e => console.log(e.detail))
</script>
```

## 设计复盘

- 初版失败状态下节拍点仍变绿（表示「敲到了」），与「已拦截」的语义冲突；改为失败时拍点变珊瑚红，绿色只代表通过。
- 初版尝试计数要等点「再试一次」才加一，通过/失败当下显示的次数不对；改为判定完成即计数，失败后重听自动换下一段节奏。
- 敲击标记与目标拍点同轴叠放，误差方向一目了然，不需要额外文字解释。
- 最终验收：桌面与移动截图检查初始、播放中、通过、失败四种状态，层级与间距无截断溢出；敲击区在移动端足够大，触屏敲击判定正常。

## 测试结果

本地 Chromium 自动化 17/17 通过：正确节奏放行、错误节奏拦截、键盘空格回敲、长按替代确认、播放期间敲击忽略、HTML 演示自定义元素与 `echo-gate-confirm` 事件、移动端触屏回敲且无横向溢出、`prefers-reduced-motion` 下仍可完成、Muse 专区列出本试验且正式作品仍为 01 件、Dot 首页不受影响、无控制台错误。
