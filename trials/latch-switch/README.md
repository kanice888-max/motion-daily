# Latch Switch · original

可独立嵌入设置行、工具栏的微型机械拨片。固定轴心、两侧凹槽、金属刻纹与微小状态指示是本体；不带业务标题、大背景、外围应用卡片或重复状态栏。无需把示例包裹层一并复制。

## 最小调用

```tsx
import {LatchSwitch} from "./LatchSwitch"
<LatchSwitch label="环境灯光" value={enabled} onChange={setEnabled}/>
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-latch-switch data-props='{"label":"环境灯光","defaultValue":false}'></md-latch-switch>
```

默认宽度 144px，宿主通过 --ls-width 调整（保留不少于44px的触控目标）；--md-accent 控制状态高光、--md-radius 作用于焦点轮廓。label 是可访问名称，布置可见业务标签由宿主负责。onLabel/offLabel 可传不超过两个字符的标记；更长文案不被强行写到拨片上。支持受控 value、非受控 defaultValue 与 disabled，onChange(newValue)；HTML 监听 latch-change 的 event.detail.value，可通过 element.setProps(next) 更新值。

## 独立使用与测试 · 2026-12-23

此前带完整墨绿色演示卡和重复状态栏的版本已经被用户退回（基准 f2ac2a1，此次只更换控件本体）。新设计用更紧凑浅金属面、尺寸合理的拨片、轴心、凹槽和少量标记传达触感；组件无业务面板。与 Crest Slider 的连续值及 Gear Dial 旋钮不同，纯机械二态拨动。独立构思，无外部设计案例。

- 8 组技术回归：1440/390px React/HTML、1080px 主内容与 260px 侧栏接入；触控、键盘、外部状态、多实例、快速反向与禁用验证通过。
- 裸控件额外 4 组：1080/390px 的独立 React 和无预装 React 的普通 HTML。设置行与窄侧栏直接插入，不隐藏节点、不覆盖私有样式；实测开关宽度 ≤145px、宿主文本不被控件包含、真实回调更新。
- 复现：npm run build；ONLY=latch-switch CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py；CHROMIUM_BIN=/tmp/chromium python tests/bare-controls.py；CHROMIUM_BIN=/tmp/chromium python tests/dec23-three-states.py。仍为隔离试作，不计新增正式名额。

独立审稿员结论：**本体与演示分离 PASS；视觉完成度 PASS。** 在 1440/390px 实际 React/HTML 页面及另建真实宿主中实测；状态点隐去会削弱通电状态辨识，保留有意义，而旧应用外壳已去除。薄边、下沉凹槽、固定轴和拨臂形成必要机械轮廓。
