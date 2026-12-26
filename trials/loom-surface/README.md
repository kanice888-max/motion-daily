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

局部 CSS 变量：`--ls-bg:#101a1c`、`--ls-h:#bca78b`、`--ls-h-light:#fff2d2`、`--ls-v:#4b6269`、`--ls-v-light:#dae9e9`、`--ls-shadow:#132021`、`--ls-aspect:5/3`、`--ls-radius:12px`。离屏、隐藏或减少动态效果时暂停；卸载释放 rAF 和监听。入口 demo.tsx / embed.tsx；源码 LoomSurface.tsx / loom-surface.css；仓库根目录 npm ci、npm run build，产物 dist/trials/loom-surface。

## Design Review · 2026-12-26
候选源码 SHA256 f80574d6ebad3dd38702e5dfc501249f6fc646c283fd29dc0714cf9f86a4abfa；CSS 59b1764b4895dc1c359ccbbb73a9dcd856487be492c0b1fa4c40c4ca264814ba。
- **本体独立可用：通过。** 独立裸效果和文章版式，React/普通 HTML ×1440/390/240px×明暗；只通过公开 CSS 变量换色、形状与宽高比，第二实例静帧42%、细织22px，独立卸载。试作入口/详情/HTML共8组，触控调相位24%，两段当前配置复制代码独立运行且静帧像素一致，0/100循环同帧。
- **视觉完整精致：通过。** 原片段重叠在厚织出现细缝，逐行遮罩替代叠画：每条水平带独立挡住交错纵带，无重复边缘。独审在42px及0/25/50/75/100相位复验无半圆露头。两格式帧间隔中位16.7/16.6ms，p90约17ms（云端 Chromium，非真机）。离屏、隐藏事件模拟、恢复、减少动态均通过。
- **内部独立视觉复审 PASS**：最终源码桌面/窄屏、明暗、两种宿主及入口；取舍对照取消 mask 即失去交错规律，保留。构建与试作验收通过。

## 2026-12-26 新版设计自审与验收（重做材质）
基准 `b5abfe5844029f7b26a4decfc2ef8ea0c72d0b15`。原版的扁平色块与规律格点像普通织物纹理，虽然交错机制正确却缺少足够鲜明的视觉层次。保留交错机制，改为较大幅度的连续弯曲，在每束光带上使用同一运动光源的渐变反射，叠加克制的横截面高光和阴影。保持无缝过下/过上结构，不做独立无意义线条。高光层初版帧间隔中位28.5ms，削减重复描画至中位18.2ms/p90 26.4ms（并发云端浏览器实测，不代表真机）。
- **本体独立可用：通过。** 两布局React/HTML、1440/390/240 明暗，第二套颜色相位与带宽、独立卸载及双实例；原试作与HTML八入口，静帧/流动、42px极值、0与100同帧截图像素相等；复制实际配置片段两格式像素相等，离屏暂停、可见恢复、减少动态静帧。
- **视觉完整精致：通过。** 同一空间反射波替代平面色块；边界依然由真实曲线和逐行独立mask决定，光泽跟随曲线而非随机固定白线，保留有意的柔和暗部。设计自审保留交织规律但重做材质，纯视觉作品无需为提高分数强加交互。旧、新默认画面及主要相位对照，原审核记录保留，试作免全量技术分。
新增基准配色默认 --ls-bg:#101a1c、--ls-h:#bca78b、--ls-h-light:#fff2d2、--ls-v:#4b6269、--ls-v-light:#dae9e9、--ls-shadow:#132021；其余原接口保持不变。

**最终内部独立视觉审核 PASS（新版）**：本体独立和视觉完整两项均 PASS；最终构建32站点组、独立双布局两种格式两尺寸明暗/窄容器均通过。统一光照方向、弯曲和真实交错同时成立；厚42px多个相位复验无断缝，0/100像素一致；移除反射层失去材质体积。 独审创新建议 4/5，仅记录创意取舍，试作不计算全量总分。审核版本 SHA256：LoomSurface.tsx `c0b3e40f4d6971d9f1b0c0f2b86955b330cd2d883a0ef0d755e47ce7f48a8ca6`；loom-surface.css `83c57d805848d2afb16c6e4fcffc3b65772323c47c4c791419c37ab18d1c162b`；demo.tsx `806ac8289b07f6f046eea60e28284744c4db157a0dc0341d238aaa10ac3c83a9`；embed.tsx `f2febad5ba1ad358812f4129375f03bd016ba0eca00755c43c7ededcfe4e5fb7`。
