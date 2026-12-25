# Motion Daily

每天探索一种可直接嵌入网页的视觉效果或交互能力。每个作品都提供 React + TypeScript 源码和普通网页可直接使用的嵌入包。

**[品牌首页](https://kanice888-max.github.io/motion-daily/) · [Docs · Dot 作品库](https://kanice888-max.github.io/motion-daily/docs/) · [Muse 作品库](https://kanice888-max.github.io/motion-daily/muse/) · [按类别浏览](https://kanice888-max.github.io/motion-daily/docs/#archive)**

[生成流程](AGENTS.md#生成流程) · [设计规范](design.md) · [Dot 任务书](DOT.md) · [Muse 任务书](MUSE.md) · [Dot 独立视觉审核](VISUAL_REVIEW.md)

以下为早期作品示例。完整目录见上方两个作品库。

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

这批旧作的历史来源保存在[当时的版本](https://github.com/kanice888-max/motion-daily/blob/a7a4a3a1f0c32162b4a9a64d3cb9bdd387a75fea/README.md#L31)，不作为创作依据。Privacy Veil 仅用于已获准查看的字段，不负责访问控制。

## 双作品库

两库共用分类和展示模板，独立收录作品。品牌首页的 Docs 进入 `/docs/`，Muse 作品库位于 `/muse/`。正式作品在 `catalog.json` 中显式标明 `collection`。每日名额按作者和北京时间分别计算。

| 作品库 | `collection` | `date` 与每日名额 | 跨日处理 |
| --- | --- | --- | --- |
| [Dot](DOT.md) | `dot` | 首次上线日，每天最多发布一件新作 | 昨日作品今天首次上线就占用今天的名额。修复已上线作品不占新名额。 |
| [Muse](MUSE.md) | `muse` | 创作日，每天最多创作一件正式作品 | 已验收的积压作品可在同一次推送中补发，各自保留创作日，逐日去重。 |

隔离试验使用 `trials.json`。已批准的历史补收录单独标记，不占新增名额，不作为今后自动转正的依据。

<details>
<summary>历史补收录记录（仅限当时批准的作品）</summary>

保留原作者、原日期和旧链接，构建按 `promotedFrom` 校验授权范围。下列日期为批准日期。

| 日期 | 作品库 | 补收录范围 |
| --- | --- | --- |
| 2026-12-22 | Dot 与 Muse | Tuck Card、Frame Shift、Gear Dial |
| 2026-12-22 | Dot | [十类原创探索](trials/dot-ten/manifest.json) 中已批准的十件 |
| 2026-12-22 | Muse | Split Bar、Seat Ribbon |
| 2026-12-23 | Dot | Chroma Loupe，以及 Ink Register、Scroll Shutter、Pulse Stamp、Line Reveal、Spine Index、Notice Ledger |
| 2026-12-24 | Dot | Hinge Nav、Margin Note |
| 2026-12-24 | Muse | Quiet Toast、Step Rail、Tag Spring |

</details>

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

按[作者总规范的生成流程](AGENTS.md#生成流程)执行。两位作者均可创作基础款、原创款和纯视觉作品。查重看两库已有和在做作品的核心体验，允许在同一类别独立探索。唯一可选的外部灵感来源是 [Motion Radar 灵感库](https://kanice888-max.github.io/motion-radar/?mode=ideas)的抽象卡片。无需浏览、采用或等待更新。不得在创作时进入素材库或追溯原作。技术问题仍可查阅技术文档。

先明确最小控件和宿主职责，用原型验证核心效果，再完成开发并专门打磨视觉与动效。按[设计规范第 5 节](design.md#5-发布前用真实画面验收)实测独立宿主、作品库列表、详情页与 HTML 演示。演示可保留有价值的构图和内容，控件须能单独取用。

两位作者均须验证本体独立性与视觉完成度。试作和小修保留实测记录，正式入库和重大改版按[综合评分与发布条件](AGENTS.md#综合评分与发布条件)全量验收。改版保留同条件对照。Dot 正式入库、隔离试作和视觉改版须获[独立视觉审核](VISUAL_REVIEW.md) PASS。证据集中写入作品 README，部署后按各自任务书复验公开页面。

## 统一展示版式

- 全部正式作品及隔离试验统一沿用 Crest Slider 的站点模板（`build.mjs`、`site.css`、`site.js`）。保留左文右演示的版式、字体、按钮和留白；Dot／Muse 作品库按最新顺序连续展示可互动的控件，左侧分类 Tab 直接筛选演示（不另列重复目录），使用方法仅在控件详情页展示。组件按需加载，提供全站统一的明暗模式切换（记住选择）。移动端分类横向滚动。
- 每日创作只设计和实现控件本身，不重新设计页面或外层版式。页面样式只作用于公共框架，组件自身通过 scoped CSS 变量保持隔离并支持宿主按需换肤。
- 主展示页与普通 HTML 演示由统一模板生成，组件仅提供 React 与自定义元素入口。旧有独立页面源码保留作参考，不再作为公共展示模板。隔离试验使用 `trials.json`，不计入正式目录。

## 共享图片

[海岸一日](assets/photos/README.md) 收录五张 1080 × 720 的写实风格生成图，共约 0.51 MB。示例见 [Rail Atlas](trials/dot-ten/rail-atlas/README.md) 和 [Lane Scrub](trials/muse-lane-scrub/README.md)。图片按 URL 复用，不随嵌入脚本重复分发。运行 `node tests/photos.cjs` 检查预览、控件交互、图片解码和历史入口。

## 通用图标

站点公共界面使用 [Lucide React](https://lucide.dev/guide/react)，由 [icons.mjs](icons.mjs) 在构建时生成内联 SVG。Dot 和 Muse 的作品按控件风格自由选择图标，详见[作者总规范](AGENTS.md#选题与交付)。

选用 Lucide 的组件可按名称导入，例如 `import { Eye } from "lucide-react"`，配合 `<Eye size={18} strokeWidth={1.8} aria-hidden="true" />` 或共享的 `<Glyph icon={Eye}/>`。仅图标按钮要有可访问名称。

复制使用 Lucide 的 React 源码时运行 `npm install lucide-react`。HTML 嵌入已包含所需图标。构建时从依赖中读取 [许可文本](https://lucide.dev/license)，写入静态页面及使用此包的脚本。自行打包分发时也要保留相应许可。构建后运行 `node tests/icons.cjs` 检查主题、收藏和独立组件。

## 在线调参与检索

在 Dot 或 Muse 作品库点击侧栏 CATEGORIES 或按 Ctrl/Cmd + K 打开搜索与收藏。支持按名称、描述、效果标签或作者搜索，星标收藏保存在当前浏览器。试验结果单独标注。运行预览后打开 `/line-reveal/`，或直接打开构建后的 `dist/line-reveal/demo.html`。在演示下方直接编辑文字、选择方向、拖动时间滑杆。演示与两种代码同步更新。预览宽度受所在列宽度限制。分享配置会将文字和参数编码在链接片段中，仅使用可分享的内容。本机链接只有在对方可访问同一页面时才能使用。

**列表页快速体验（两库共用）**：本体已可直接操作时只保留必要提示；无直接入口的作品在 `playground.gallery` 声明必要的操作。例如 `{"replay":true}` 调用 HTML 元素公开的 `replay()`；`{"fields":["offset"]}` 从现有字段选择滑杆；`{"fields":["status","progress"],"when":{"progress":{"status":"working"}}}` 只在进行中显示进度。当前快速面板支持 range/select，合并已有 data-props，不改动本体其他数据。避免完整编辑器、重复控件和多余说明。用 `python tests/gallery-quick.py` 实测现有范例（可设置 CHROMIUM 路径），新增作品亦需验证真实列表交互。

- 参考 [Line Reveal](trials/line-reveal/README.md) 及 [catalog.json](catalog.json) 中的 playground 声明。默认详情和 HTML 演示始终沿用原模板。「调整效果」在同一页的演示与使用方法之间默认展开。直接更新原演示，禁止照搬其他站点的调参页面或要求用户进入子页。
- component 对应同名 React 文件的具名导出，tag 是自定义元素名。files 按组件 TSX、样式、其他源码排列。dependencies 描述运行要求。fields 支持 text、select、range，设置 key、label、默认值和范围或选项，presets 仅覆盖指定字段。
- 调参区的 `select` 字段用带文字的单选按钮组呈现，保留方向键操作。方向和动静状态带图标。配色选项可声明 `swatches`，按选项键提供底色、线条色和强调色三个六位十六进制色值，见 [Tideprint](trials/tideprint/README.md)；使用 `swatchStyle: "blocks"` 直接显示色块，避免借用不相关的效果图案（如 Prism Glass）。验收时检查选中反馈、键盘焦点、手机触控、明暗模式与代码同步。
- [playground.mjs](playground.mjs) 生成界面，[site.js](site.js) 维护当前配置及两种代码。React 演示在 `#demo` 监听 `md-preview`，用 `event.detail` 渲染当前配置，仅当 `event.replay` 为真时显式重播。HTML 监听 `data-props` 更新，并实现 `replay()`。回调留在宿主代码。示例中只传可序列化参数。
- 共享嵌入 `defineWidget` 现在将 `data-props` 与 `el.setProps(next)` 视为原位更新，保留组件内部状态。更新默认值并复位请用 `el.props = next` 或 `el.setProps(next, true)`，保留配置重建请用 `el.replay()`。演示入口从 `components/shared/demo-shell.tsx` 导入 `mountExamples`。
- 构建后可运行 `node tests/continuity.cjs` 检查连续输入与重播，`node tests/embed-regression.cjs` 检查旧路径、独立嵌入和离屏恢复。
- 完成构建后用 `node tests/playground.cjs` 验证独立页面接入、预设、分享、收藏和复用。需能通过 NODE_PATH 加载 Playwright，并已安装 Edge。新旧版截图可分别运行 `node tests/compare-stages.cjs before` 与 `node tests/compare-stages.cjs after`，保存在 node_modules/.review。

### 本地只读 MCP

`npm run build` 输出 dist/components.json。客户端以 node 为命令、仓库中 mcp.mjs 的绝对路径为唯一参数启动 [stdio 服务](mcp.mjs)，无需额外依赖。服务只读取构建索引及对应 README，不修改客户端配置。协议参考 [MCP 工具](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) 和 [stdio 传输](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)。

- `search_components` 接收 query，按关键词查询，空串列出全部，trial 区分试验和正式作品。
- `get_component` 接收 slug，返回相对路径、接入说明、两种示例及可用参数。目录改动后重新构建索引。

## 添加组件

新正式作品在 `components/<category>/<slug>/` 下维护组件、样式、README、`demo.tsx` 和 `embed.tsx`。分类沿用 `build.mjs` 的 categories 表。使用 `#demo` 作为 React 挂载点。两个入口复用同一组件，分别输出 demo 和 embed 的 JS 与 CSS。统一构建自动生成详情与独立 HTML 演示，使用相对路径引用嵌入包。

1. **准备记录。** 使用全库唯一的英文短名 `slug`，避开 `dot`、`muse`、`docs`、`trials`，保留已发布的短名。按[双作品库](#双作品库)填写 `collection` 和 `date`。填入 `category`、`tags`、`description`、操作提示 `hint` 及两种用法 `react` 和 `element`。`react` 必须体现关键 Props。正式作品还须标注 `track` 为 `core` 或 `original`，供两库分类筛选与统计。
2. **预览与验收。** 正式候选在本地 `catalog.json` 追加记录以构建真实列表，试作仅写入 `trials.json`。两者都提供自然准确的中文主标题 `titleZh` 与稳定英文名 `title`，不改变已有 URL 和程序标识。按[创意选题与验收](#创意选题与验收)完成实测，未通过的候选保留草稿，不提交到正式目录。
3. **提交与复验。** 核对最新 main 并保留其他作者的改动。确认待发布版本满足全部适用条件后再提交。GitHub Actions 将构建并发布 dist 到 Pages。确认本次部署成功，复验公开入口和交付链接。
