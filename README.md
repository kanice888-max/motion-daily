# Motion Daily

每天探索一种有用的交互动效。每个作品都提供 React + TypeScript 源码和普通网页可直接使用的嵌入包。

**[品牌首页](https://kanice888-max.github.io/motion-daily/) · [Docs · Dot 作品库](https://kanice888-max.github.io/motion-daily/docs/) · [Muse 作品库](https://kanice888-max.github.io/motion-daily/muse/) · [按类别浏览](https://kanice888-max.github.io/motion-daily/docs/#archive)**

| 日期 · 北京时间 | 组件 | 分类 | 使用 |
| --- | --- | --- | --- |
| 2026-12-23 | [Route Fork](https://kanice888-max.github.io/motion-daily/route-fork/) | 按钮与输入 | [源码与说明](components/inputs/route-fork/) · [HTML](https://kanice888-max.github.io/motion-daily/route-fork/demo.html) |
| 2026-12-22 | [Crest Slider](https://kanice888-max.github.io/motion-daily/crest/) | 按钮与输入 | [源码与说明](components/inputs/crest/) · [HTML](https://kanice888-max.github.io/motion-daily/crest/demo.html) |
| 2026-12-22 | [Tuck Card](https://kanice888-max.github.io/motion-daily/tuck-card/) | 卡片与内容展示 | [源码与说明](trials/dot-check/) · [HTML](https://kanice888-max.github.io/motion-daily/tuck-card/demo.html) |
| 2026-12-22 | [Time Slots](https://kanice888-max.github.io/motion-daily/frame-shift/) | 按钮与输入 | [源码与说明](components/inputs/frame-shift/) · [HTML](https://kanice888-max.github.io/motion-daily/frame-shift/demo.html) |
| 2026-12-22 | [Tether Triage](https://kanice888-max.github.io/motion-daily/muse-tether-triage/) (Muse) | 手势与交互操作 | [源码与说明](components/physics/muse-tether-triage/) · [HTML](https://kanice888-max.github.io/motion-daily/muse-tether-triage/demo.html) |
| 2026-12-22 | [Gear Dial](https://kanice888-max.github.io/motion-daily/muse-gear-dial/) (Muse) | 按钮与输入 | [源码与说明](trials/muse-gear-dial/) · [HTML](https://kanice888-max.github.io/motion-daily/muse-gear-dial/demo.html) |

## Dot 组件替换

六个位置沿用编号、原发布日期、网址及试验别名。正式入口改从 `components` 构建，`catalog.json` 的 `replaces` 记录原名。原始试验和当年的评审留在 `trials`。旧的 React 导出、自定义元素和事件与新版不兼容，接入时请按下表中的说明更新。仍需原功能的项目可固定使用旧版源码或已下载的嵌入包。

| 编号 | 原组件 | 新组件与接入说明 | 操作结果 |
| --- | --- | --- | --- |
| 013 | Range Echo | [Space Planner](components/data/dot-range-echo/) | 预估释放空间，返回候选项 ID，不删除文件 |
| 011 | Milestone Rail | [Section Reader](components/scroll/dot-depth-chronicle/) | 长文跳读，返回当前章节 ID |
| 010 | Orbit Order | [Priority List](components/physics/dot-orbit-order/) | 拖动或按键重排，提交完整顺序 |
| 009 | Light Rake | [Privacy Veil](components/fx/dot-light-rake/) | 遮挡和复制联系方式，失焦收起 |
| 008 | Proof Lens | [Image Drop](components/media/dot-proof-lens/) | 校验、预览并返回本地图片文件 |
| 003 | Frame Shift | [Time Slots](components/inputs/frame-shift/) | 跨日浏览并选择可预约时段 |

构建后可运行 `node tests/dot-replacements.cjs`。测试环境需能加载 Playwright，Windows 默认使用 Edge，可用 `CHROMIUM_BIN` 指定浏览器。设置 `REVIEW_DIR` 后可保留过程截图。复制测试在浏览器中替换剪贴板接口，不读写系统剪贴板。

选题对照了 [Animate UI](https://animate-ui.com/docs/primitives) 的选择和复制控件、[Motion-Primitives](https://motion-primitives.com/docs/in-view) 的可见性动效、[Magic UI](https://magicui.design/docs/components/file-tree) 的文件层级、[Cult UI](https://www.cult-ui.com/docs/components/sortable-list) 的列表排序、[React Bits](https://reactbits.dev/components/animated-list) 的列表动效和 [Fancy Components](https://www.fancycomponents.dev/docs/components/text/scroll-and-swap) 的滚动反馈。字段显隐的产品边界参考 [Vercel 的变量管理](https://vercel.com/docs/environment-variables/sensitive-environment-variables)。Privacy Veil 仅用于已获准查看的字段，不负责访问控制。

## 双作品库

Dot 与 Muse 使用同一套展示模板和分类，但各自独立收录作品。每个作品在 catalog.json 指定 `collection`（`dot` 或 `muse`），每个作品库按北京时间每天最多一件正式作品；slug 全库唯一。品牌首页的 Docs 进入 `/docs/` 下的 Dot 作品库，Crest Slider 是其初始收录作品；Muse 作品库位于 `/muse/`。隔离试验默认仍与正式目录分开。2026-12-22 用户特批将当日既有三个试验（Tuck Card、Frame Shift、Gear Dial）补收录进各自作品库，保留真实日期及旧链接；由受限的 `promotedFrom` 标记，不计入新增每日创作数量。同日用户再次特批将十类原创探索全部收录进 Dot 正式实例（仅限 `trials/dot-ten/manifest.json` 的既有十件），同样保存原日期、作者、原链接与独立演示。上述两次补收录例外仅限已批准的这十三件；同日晚用户再次特批将 Muse 的 Split Bar、Bead Count、Seat Ribbon 三件试验补收录进 Muse 正式实例（Echo Gate 保留隔离试验），同样保留原日期与旧链接。未来仍遵循每日一件规则。

Dot、Muse 和其他组件作者在选题前先读 [AGENTS.md](AGENTS.md)。Dot 按 [design.md](design.md) 第 5 节、Muse 按 [MUSE.md](MUSE.md) 第 4 节实测。发布前统一按作者总规范的[综合评分与发布条件](AGENTS.md#综合评分与发布条件)完成量化评分与独立设计评审。已有作品改版前保存原版画面与交互，改后按同一条件对比，结果写入作品 README。

## 品牌首页

首页在当前浏览器首次访问时静音播放 4 秒片头。访客可以开启声音、跳过或重播。启用减少动态效果后直接进入静态首页。16 秒品牌短片只在点击时加载，两段视频都会按当前方向选择横版或竖版。直接访问 Docs 或已分享的组件地址不会触发片头。原来的分类链接和作品锚点自动转往 Docs。

首页由 `landing.mjs`、`landing.css`、`landing.js` 生成。全站左上角使用 `brand/loop.svg`，点击可返回品牌首页。

## 本地运行

使用 Node.js 24，在仓库根目录执行以下命令。修改后再次构建并刷新预览。

```sh
npm ci
npm run build
npm run preview
```

## 创意选题与验收

完整铁律见 [AGENTS.md](AGENTS.md)。

- **正式库实行双轨制（均可直接复用，禁止搬运源码）**：
  - **轨 A · 实用基础款（`core`，约 40%–50%）**：高频通用控件与动效容器（标签页、状态栏、弹窗、开关、按钮、文字/数字原语等），允许采用成熟交互模式，重点打磨细节手感、形态变体、无障碍与 CSS 变量换肤。
  - **轨 B · 原创机制款（`original`，约 40%–50%）**：落在真实高频槽位上，但用区别于现有主流组件库的原创交互/物理机制解决真实操作痛点（如 Crest Slider、Clasp Confirm、Spine Index）。
- **数据与 UI 解耦**：禁止 0 Props 组件；示例数据与模拟定时器只放 `demo.tsx`。核心颜色与圆角须通过带默认值的 scoped CSS 变量暴露，方便宿主换肤。
- **先定槽位，再定向调研**：不强求每天盲搜今日热点。选定槽位与轨道后，定向查 6 大标杆库与成熟产品做 API 校准、查重避坑与痛点定位。纯脑洞玩具仅归入 `trials/`。

## 发布前 Design Review（必做）

发布前必须实际打开构建后的 React 展示页与普通 HTML 演示，以资深 UI/UX 设计师的视角进行一次独立的 Design Review。**程序跑通、构建或自动化测试通过，不代表设计验收通过。**

- **前置否决审查（任一答“否”不得入库）**：① 换一套行业业务数据是否依然成立？ ② 能否列出 3 个真实产品可落地的页面位置？ ③ 不改源码能否只靠 Props 接上真实数据与回调？ ④ `core` 是否独立编写且细节扎实 / `original` 是否与 6 大参考站及仓库历史无同质撞脸并能说清原创机制？
- 实际操作控件，查看初始、交互过程中、完成和恢复/撤销等关键状态；使用真实截图或录屏检查动效，而不是仅阅读代码、凭描述判断或只检查最终一帧。至少检查桌面和移动尺寸。
- 检查视觉完成度：构图、比例、尺寸、对齐、文字层级、色彩、间距、材质和细节是否精致统一；是否有突兀留白、文字截断、遮挡、溢出、布局跳动或冗余的演示容器。
- 检查动效与交互逻辑：运动路径、层级遮挡、物理连续性、节奏、速度和反馈是否符合用户预期；前后状态是否清晰、自然、可逆（如适用）。不得出现无理由缩放、跳位、变形或尺寸漂移。
- 检查可用性和可访问性：鼠标、键盘、触屏（适用时）、快速连续操作、减少动态效果、CSS 变量换肤及 `demo.tsx` 与 README 使用**两套异构业务数据**的表现。
- 自评发现问题必须先修改、重新运行并再次 Review。设计不达标就继续迭代或放弃该选题，不得为完成每日数量直接发布。每次在作品 README 中简要记录设计复盘（发现的问题、所做改进、最终验收结果），并在发布后再以公开页面复查。

## 统一展示版式

- 全部正式作品及隔离试验统一沿用 Crest Slider 的站点模板（`build.mjs`、`site.css`、`site.js`）。保留左文右演示的版式、字体、按钮和留白；Dot／Muse 作品库按最新顺序连续展示可互动的控件，左侧分类 Tab 直接筛选演示（不另列重复目录），使用方法仅在控件详情页展示。组件按需加载，提供全站统一的明暗模式切换（记住选择）。移动端分类横向滚动。
- 每日创作只设计和实现控件本身，不重新设计页面或外层版式。页面样式只作用于公共框架，组件自身通过 scoped CSS 变量保持隔离并支持宿主按需换肤。
- 主展示页与普通 HTML 演示由统一模板生成，组件仅提供 React 与自定义元素入口。旧有独立页面源码保留作参考，不再作为公共展示模板。隔离试验使用 `trials.json`，不计入正式目录。

## 添加组件

在 `components/<category>/<slug>/` 下维护组件、样式、README、`demo.tsx` 和 `embed.tsx`（统一使用 `#demo` 作为 React 挂载点）。两个入口复用同一组件，分别输出 demo 和 embed 的 JS 与 CSS。构建会自动生成独立 HTML，使用相对路径引用嵌入包；无需手写展示页面。新增类别标识请参考 `build.mjs` 的 categories 表。

追加一条 `catalog.json` 记录，沿用既有字段，使用全库唯一的英文短名、对应的 collection 及北京时间发布日期。`react` 字段须体现关键 Props（不要写 0 Props 用法）。每件正式作品须标注 `"track": "core"`（基础款）或 `"track": "original"`（原创款）。Dot 和 Muse 作品库分别按此字段生成「全部 / 基础款 / 原创款」标签及数量，选定后可按 `category` 进一步筛选。构建时生成首页、分类筛选、固定详情页和独立 HTML 预览。为保持链接有效，请保留已发布的短名。检查 React 和普通网页两种用法，再提交到 main。GitHub Actions 将构建并发布 dist 到 Pages。
