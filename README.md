# Motion Daily

每天探索一种有用的交互动效。每个作品都提供 React + TypeScript 源码和普通网页可直接使用的嵌入包。

**[Dot 作品库](https://kanice888-max.github.io/motion-daily/) · [Muse 作品库](https://kanice888-max.github.io/motion-daily/muse/) · [按类别浏览](https://kanice888-max.github.io/motion-daily/#archive)**

| 日期 · 北京时间 | 组件 | 分类 | 使用 |
| --- | --- | --- | --- |
| 2026-12-22 | [Crest Slider](https://kanice888-max.github.io/motion-daily/crest/) | 按钮与输入 | [源码与说明](components/inputs/crest/) · [HTML](https://kanice888-max.github.io/motion-daily/crest/demo.html) |

## 双作品库

Dot 与 Muse 使用同一套展示模板和分类，但各自独立收录作品。每个作品在 catalog.json 指定 `collection`（`dot` 或 `muse`），每个作品库按北京时间每天最多一件正式作品；slug 全库唯一。首页为 Dot 作品库，Crest Slider 是其初始收录作品；Muse 作品库位于 `/muse/`。隔离试验仍与正式目录分开。

Muse 每日创作任务书见 [MUSE.md](MUSE.md)。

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

## 统一展示版式

- 全部正式作品及隔离试验统一沿用 Crest Slider 的站点模板（`build.mjs`、`site.css`、`site.js`）。保留左文右演示的版式、字体、按钮和留白；左侧为分类 Tab，提供全站统一的明暗模式切换（记住选择）。移动端分类横向滚动。
- 每日创作只设计和实现控件本身，不重新设计页面或外层版式。控件视觉保持独立，不能为了配合站点模板或暗黑模式而改色、改风格。页面样式只作用于公共框架。
- 主展示页与普通 HTML 演示由统一模板生成，组件仅提供 React 与自定义元素入口。旧有独立页面源码保留作参考，不再作为公共展示模板。隔离试验使用 `trials.json`，不计入正式目录。

## 添加组件

在 `components/<category>/<slug>/` 下维护组件、样式、README、`demo.tsx` 和 `embed.tsx`（统一使用 `#demo` 作为 React 挂载点）。两个入口复用同一组件，分别输出 demo 和 embed 的 JS 与 CSS。构建会自动生成独立 HTML，使用相对路径引用嵌入包；无需手写展示页面。新增类别标识请参考 `build.mjs` 的 categories 表。

追加一条 `catalog.json` 记录，沿用既有字段，使用全库唯一的英文短名、对应的 collection 及北京时间发布日期。构建时生成首页、分类筛选、固定详情页和独立 HTML 预览。为保持链接有效，请保留已发布的短名。检查 React 和普通网页两种用法，再提交到 main。GitHub Actions 将构建并发布 dist 到 Pages。
