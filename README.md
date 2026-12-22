# Motion Daily

每天探索一种有用的交互动效。每个作品都提供 React + TypeScript 源码和普通网页可直接使用的嵌入包。

**[在线体验](https://kanice888-max.github.io/motion-daily/) · [按类别浏览](https://kanice888-max.github.io/motion-daily/#archive)**

| 日期 · 北京时间 | 组件 | 分类 | 使用 |
| --- | --- | --- | --- |
| 2026-12-22 | [Crest Slider](https://kanice888-max.github.io/motion-daily/crest/) | 按钮与输入 | [源码与说明](components/inputs/crest/) · [HTML](https://kanice888-max.github.io/motion-daily/crest/demo.html) |

## 本地运行

使用 Node.js 24，在仓库根目录执行以下命令。修改后再次构建并刷新预览。

```sh
npm ci
npm run build
npm run preview
```

## 创意选题与验收

- 优先探索有独特交互机制、辨识度高的动效或鲜明视觉语言，尽量不制作普通、基础的控件。
- 基础控件（如按钮、开关、下拉框、滑杆、普通标签切换等）只有在交互、动效或视觉表现至少有一项明显突出、具有原创特点时，才值得作为选题。
- 仅更换配色、圆角、阴影，或叠加常见的淡入淡出、缩放、滑动等过渡，不构成足够的新颖性。优先让动效参与交互逻辑、反馈、空间关系或信息表达，而非单纯装饰。
- 开发前先调研国际前沿设计案例，并明确本作品相较于常规方案的独特之处。若无法清晰说明为什么值得展示，应重新选题，不为完成每日数量而降低标准。

## 添加组件

在 `components/<category>/<slug>/` 下维护组件、样式、README、`demo.tsx`、`embed.tsx` 和 `demo.html`。两个入口复用同一组件，分别输出 demo 和 embed 的 JS 与 CSS。独立 HTML 使用相对路径引用嵌入包。新增类别标识请参考 `build.mjs` 的 categories 表。

追加一条 `catalog.json` 记录，沿用既有字段，使用唯一的英文短名和北京时间发布日期。构建时生成首页、分类筛选、固定详情页和独立 HTML 预览。为保持链接有效，请保留已发布的短名。检查 React 和普通网页两种用法，再提交到 main。GitHub Actions 将构建并发布 dist 到 Pages。
