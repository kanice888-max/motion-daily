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

## 添加组件

在 `components/<category>/<slug>/` 下维护组件、样式、README、`demo.tsx`、`embed.tsx` 和 `demo.html`。两个入口复用同一组件，分别输出 demo 和 embed 的 JS 与 CSS。独立 HTML 使用相对路径引用嵌入包。新增类别标识请参考 `build.mjs` 的 categories 表。

追加一条 `catalog.json` 记录，沿用既有字段，使用唯一的英文短名和北京时间发布日期。构建时生成首页、分类筛选、固定详情页和独立 HTML 预览。为保持链接有效，请保留已发布的短名。检查 React 和普通网页两种用法，再提交到 main。GitHub Actions 将构建并发布 dist 到 Pages。
