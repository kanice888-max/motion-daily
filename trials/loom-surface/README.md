# 经纬织面 · Loom Surface

隔离试作 / 背景与视觉特效 / original。两束曲线共享节点，交错顺序随格点奇偶固定；连续形变是严格周期函数。遮罩只截断真实交叉点下方的经纬带，不在交叉处重复叠画光泽，避免拼片接缝。作为可覆盖装饰层不接受输入；宿主决定尺寸与前景。不使用外部图或动画素材。独立构思；两库比对机制和视觉规律后未见同样的动态交错织纹，未调用 Radar。

## 接入
React 19.3.1 / React DOM 19.3.1，无额外依赖，导入 LoomSurface.tsx。
```tsx
<LoomSurface phase={42} ribbon={22} motion="still" style={{"--ls-aspect":"2/1","--ls-radius":"0px"} as React.CSSProperties} />
```
```html
<link rel="stylesheet" href="./embed.css">
<script type="module" src="./embed.js"></script>
<md-loom-surface data-props='{"phase":42,"ribbon":22,"motion":"still"}'></md-loom-surface>
```
事件：无业务回调；通过 props / data-props 更新。

| 参数 | 默认 |
|---|---|
| phase | 18%，0–100，0 与 100 同帧 |
| period | 18s，6–60 |
| ribbon | 32px，16–42 |
| motion | flow；still 为静帧 |
| className / style | undefined |

局部 CSS 变量：`--ls-bg:#1e292b`、`--ls-h:#c99d6d`、`--ls-h-light:#ead5ae`、`--ls-v:#517a78`、`--ls-v-light:#85aaa4`、`--ls-shadow:#172023`、`--ls-aspect:5/3`、`--ls-radius:12px`。离屏、隐藏或减少动态效果时暂停；卸载释放 rAF 和监听。入口 demo.tsx / embed.tsx；源码 LoomSurface.tsx / loom-surface.css；仓库根目录 npm ci、npm run build，产物 dist/trials/loom-surface。

## Design Review · 2026-12-26
候选源码 SHA256 f80574d6ebad3dd38702e5dfc501249f6fc646c283fd29dc0714cf9f86a4abfa；CSS 59b1764b4895dc1c359ccbbb73a9dcd856487be492c0b1fa4c40c4ca264814ba。
- **本体独立可用：通过。** 独立裸效果和文章版式，React/普通 HTML ×1440/390/240px×明暗；只通过公开 CSS 变量换色、形状与宽高比，第二实例静帧42%、细织22px，独立卸载。试作入口/详情/HTML共8组，触控调相位24%，两段当前配置复制代码独立运行且静帧像素一致，0/100循环同帧。
- **视觉完整精致：通过。** 原片段重叠在厚织出现细缝，逐行遮罩替代叠画：每条水平带独立挡住交错纵带，无重复边缘。独审在42px及0/25/50/75/100相位复验无半圆露头。两格式帧间隔中位16.7/16.6ms，p90约17ms（云端 Chromium，非真机）。离屏、隐藏事件模拟、恢复、减少动态均通过。
- **内部独立视觉复审 PASS**：最终源码桌面/窄屏、明暗、两种宿主及入口；取舍对照取消 mask 即失去交错规律，保留。构建与试作验收通过。
