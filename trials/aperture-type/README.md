# 光缝展字 / Aperture Type
文字与排版 · original · 隔离试作

两道斜向的显影边从中心向两侧退开，暖色只跟随前沿，经过后留下完整的墨色字。轮廓使还未显影的文字位置可辨，最终不留额外装饰。文字不是截图：原始文本参与真实断行，两个显示层在同一排版框中叠加并标记为辅助技术不可见。组件不改动宿主的页面、字体或其他文本。

## React

```tsx
import { ApertureType } from "./ApertureType"
<ApertureType text={"心有微光。\nA gentle light."} angle={75} duration={1800}/>
```

独立静帧：`<ApertureType text="A quiet morning." motion="still" phase={36} />`。外部更新 `phase` 可控制进度；自动播放时是起播位置，静帧时就是所见进度。

## 普通 HTML

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/trials/aperture-type/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/trials/aperture-type/embed.js"></script>
<md-aperture-type data-props='{"text":"心有微光。\nA gentle light.","angle":75,"duration":1800}'></md-aperture-type>
```

可通过元素 `setProps({...element.props, motion:"still", phase:36})` 动态更新配置，`replay()` 重新播放自动模式。直接赋值 `props` 会重新挂载。纯视觉效果，无业务回调、事件或固定图片。离线下载 embed.js/css 至页面所在目录，用普通静态服务器运行 demo.html。

| 参数 | 默认 | 含义 |
| --- | --- | --- |
| text | 必填 | 可替换文字，支持真实换行；空串不显示 |
| phase | 0 | 0–100，自动模式起始进度／静帧当前进度 |
| duration | 1350 | 300–5000ms，全程时长；播放中调节时间尺度 |
| motion | flow | flow 自动显影（进入视口触发），still 静帧 |
| angle | 105 | 45–135°，斜向开口梯度角度 |
| className / style | — | 宿主自定义 |

| 局部 CSS 变量 | 默认 |
| --- | --- |
| --at-ink | currentColor（宿主文字色） |
| --at-accent | 25% 墨色与 75% 暖橙混合 |
| --at-font | Georgia, Times New Roman, serif |
| --at-size | clamp(1.75rem,15cqi,6.3rem) |
| --at-weight | 400 |
| --at-leading | 1.02 |
| --at-tracking | -.055em |

宿主决定宽度、背景、文字内容、位置和外部间距。在组件本身未强制站点色；本站演示以公共主题文字色传入变量。纯 React 19 + TypeScript，普通 HTML 包自带相同 React 运行时；无额外依赖或外部素材。

## Design Review · 2026-12-26

- **独立构思与查重。** 选题从注意力由周边向焦点收拢的抽象规律发展为反向开口、真实文字显影：不搬运原始图形、动效编排或代码。新脚本 `node scripts/radar.mjs --author dot` 实际返回 3 张抽象卡，离线脚本测试 12/12 通过；不浏览素材库或追溯原作。核对可见两库 37 正式、17 试作；逐行浮现是按行移动，错版套印是两块印版错位，曲流排字是真实换行重排，斜切数字是数字分片滚动，本作无移位或重排，是两条对称光缝过界留下墨色的文字揭示。不可见的正在创作选题无法核实。
- **本体独立可用。** 同一文本两显示层均为 ARIA 隐藏；原始轮廓层保留真实文本。独立 React 与 HTML 各测试裸标题和图文并列版面，更换中英文、进度、角度、字号、色彩及明暗背景，不带演示框、按钮、标题卡片或站点样式。
- **视觉完整性。** 静止轮廓透露结构；开口以实际文字内容宽度而不是空白容器为中心，暖色边只存在于移动的界面，落定回归纯墨字。初版使用透明 currentColor 导致轮廓不可见且中轴偏右，改为独立透明填色及内在排版宽度，再以平滑的中心对称曲线和较大编辑式字形打磨。暗主题首次送审发现共享 #demo 固定的深色文字；只在演示传入公共主题色，不污染本体。最终视觉判断见独立复审记录。
- **实测。** Chromium + Playwright，真实隔离预览、React 详情与普通 HTML，1440×930／390×930，明暗共 8 入口；实际从试验目录进入。初启 16、半开 36、落定 100，静帧 5→67→32→88→10、角度 128°、重置与重播、替换文字都通过。90 字含中英文及 70 连续字符在 240px 仍自然断行，无意外溢出；原样输入含单双引号、换行、尖括号、& 与字面 </script>，没有额外节点或脚本。复制实际生成的两种代码至独立页，静帧 10 / 128° 的截图逐像素相同（均差 0.0），参数与文本一致。两个独立真实布局双格式分别测试 1440、390、240 宽度与两种主题共 12 组，改第二主题色与字号、外部静帧 22→72、替换文字、卸载第一实例时第二例维持 44。第三自动实例离屏从 0 开始，滚入后进度约 9%，离屏冻结，回到视口约 16%；模拟 document.hidden 后停在同帧，可见后继续到 24%。两格式开启减少动态效果时自动态直接为 100，仍可手动查看 36 的静帧。无相关运行时错误。未测试实体手机或非 Chromium 浏览器。
- **独立视觉复审 PASS。** 初审指明站点深色前景继承导致墨字几乎不可读，按上面方式修复。复审 1440/390 双格式、双主题及 240px 深色，墨色 (241,240,233) 在背景 (24,26,28) 清楚；用相同状态隐藏轮廓只剩难辨的字块，去除暖色前沿则失去开缝运动边界和节奏，确认两个元素有表达作用。裸控件、示例、静帧、自动重播、第二布局/换肤和替换文本均通过。两项强制要求分别 PASS，试作按新规则无需全量技术评分。
- **最终审稿版本 SHA256**：
  - ApertureType.tsx: `694f7cb248b82f4c3c57bf4f6800aaf3fb8312c805e57a31a79cae85fe5f5f0f`
  - aperture-type.css: `a7c2d3f8dc3289afa0583624b3d2c2ee25fa5efa95489d97da03dea29ef0ff0b`
  - demo.tsx: `82eede2a2d3f531735329c5b046d13dc3eb980aedc32ceb6d27e4ec9ece7570e`
  - embed.tsx: `e348dd7fb0d685443856bfbcb8fd7d0bbb6937dee4239677194b37a101213b35`

提交前再次核对 main：保留 Muse 并发加入的环绕指标（环绕数据胶囊，与文字光缝无核心重复）；重新构建后核心 JS/CSS 与独审版本完全一致，原有 18 条试作记录和 37 条正式记录原样保留。仅追加本试验；本地验收通过，部署和线上复验结果以发布流程为准。
