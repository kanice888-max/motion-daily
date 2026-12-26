# 节拍采样 · Tap Tempo

隔离试作 / 按钮与输入 / core。真实连续点按间隔的中位数换算 BPM，不播放或生成音乐；短于 200 ms 的误触不计，间隔超过阈值后重新采样。短刻度只表示有效间隔和样本容量，不是装饰。独立构思；比对 catalog.json 与 trials.json 的中英文名称、功能和交互机制，未见同类节拍采样。未取用 Motion Radar。

## 接入
React 19.3.1 / React DOM 19.3.1，无额外依赖。导入同目录 `TapTempo.tsx`（同时导入局部 CSS）。
```tsx
<TapTempo windowSize={3} gap={1200} label="节拍" onTempo={bpm => console.log(bpm)} />
```
普通 HTML，浏览器直接加载已构建的同源 JS/CSS：
```html
<link rel="stylesheet" href="./embed.css">
<script type="module" src="./embed.js"></script>
<md-tap-tempo data-props='{"windowSize":3,"gap":1200,"label":"节拍"}'></md-tap-tempo>
```
事件 `tap-tempo-change` 的 detail.value 为 number|null。初次点按与停顿后返回 null；至少两个有效点按得到 BPM。编程修改 `element.props` 或 data-props；resetKey 变化清空内部状态。

| 参数 | 默认 |
|---|---|
| label | TAP |
| windowSize | 5，2–8 |
| gap | 2200 ms，800–4000 |
| disabled | false |
| resetKey | undefined |
| onTempo | undefined |
| className / style | undefined |

颜色和圆角：`--tt-surface:#242b29`、`--tt-ink:#e9ece3`、`--tt-accent:#dbed9a`、`--tt-radius:22px`，在 style 内覆盖或给局部实例设置。入口 demo.tsx / embed.tsx；源码 TapTempo.tsx / tap-tempo.css；仓库根目录 npm ci、npm run build，产物 dist/trials/tap-tempo。

## Design Review · 2026-12-26
候选源码 SHA256 a0266c32555e31ba6c2e4070a8d5346fcd590875abc08c868a2596d070429105；CSS bc741c6fcd4d9ecfb47b5662b257e61f5391c1fdb31a2b6bd3690227d681cd0d。
- **本体独立可用：通过。** 独立最小与文章工具栏式真实宿主，React/普通 HTML ×1440/390/240px×明暗；公开 props 换标签、样本窗口、重启、换肤，测回调一致、双实例隔离、禁用、卸载。详情及试作入口共8组，复制两种用法均运行；实际点击、键盘空格和模拟触屏均按真实间隔计算，首拍为 —，超时重启。触屏两格式最后测得113/109 BPM；均非真机。
- **视觉完整精致：通过。** 暗色底、数字与圆形按压区明确对应；采样刻度保留可见数量反馈，按压脉冲克制。修复手机原生点击高亮覆盖，焦点仍可见。减少动态保留状态。
- **内部独立视觉复审 PASS**：当前源码、两项质量均通过；8入口及独立双布局明暗桌面/手机复验，实测首次、连续采样、间隔重置、键盘焦点。取舍对照：删除样本短条会失去有效样本数量提示，保留。构建与试作验收通过。
