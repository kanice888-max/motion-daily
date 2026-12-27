# Motion Daily

每天探索一种可直接嵌入网页的视觉效果或交互能力。每个作品都提供 React + TypeScript 源码和普通网页可直接使用的嵌入包。

**[品牌首页](https://kanice888-max.github.io/motion-daily/) · [Docs · Dot 作品库](https://kanice888-max.github.io/motion-daily/docs/) · [Muse 作品库](https://kanice888-max.github.io/motion-daily/muse/) · [按类别浏览](https://kanice888-max.github.io/motion-daily/docs/#archive)**

[作者总规范](AGENTS.md) · [Dot 任务书](DOT.md) · [Muse 任务书](MUSE.md) · [专项索引](AGENTS.md#专项索引) · [Dot 独立视觉审核](VISUAL_REVIEW.md)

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
| 2026-12-27 | Dot | Contour Type、Pivot Plate、Aperture Type、Shortcut Chord、Heading Reel、Palette Proof |
| 2026-12-27 | Muse | Avatar Stack、Magnet Button、Save Pulse、Caption Track |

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

每天开工只需读最新 main 上的 [AGENTS.md](AGENTS.md) 和自己的任务书。先按[生成流程](AGENTS.md#生成流程)构思，五份专项按[章节索引](AGENTS.md#专项索引)选查，工程问题查本页相关段落。两位作者结合[三处实测](AGENTS.md#三处实测)做[设计自审与返工](AGENTS.md#设计自审与返工)，仅 Dot 另走[独立视觉审核](VISUAL_REVIEW.md)。未满足[发布条件](AGENTS.md#综合评分与发布条件)就保留草稿。

### 按需读取灵感

在仓库根目录用 Node.js 24 运行 [radar.mjs](scripts/radar.mjs)。脚本用 Motion Radar 的公开发布密钥直读 Supabase，仅请求编号、日期、类别和三项抽象内容。无须安装依赖、构建网站或打开浏览器。

```sh
node scripts/radar.mjs --author dot
node scripts/radar.mjs --author muse
node scripts/radar.mjs --author dot --category 微动效 --random 2
node scripts/radar.mjs --author muse --days 7 --limit 1
```

新卡以 `value`（设计价值）、`principle`（核心规律）、`question`（开放命题）为主，可另有 `interaction`、`variables`、`tradeoff` 和 `extension`。旧卡合并视觉与运动描述，缺失价值不补写，过滤旧演示步骤和技术线索。脚本不请求原作信息或素材清单。[解析器](scripts/idea.mjs)与 Motion Radar 同格式，两个项目可独立运行。

必须指定本人 `--author`。脚本按运行时的北京日期和卡片 ID 将全库划分为两个互斥的池，每天零点重新分组。同日新增卡片、改变筛选条件或返回顺序不影响原有归属。默认在本人池内随机取 3 张，不足时只返回可用卡片。单次不重复，不保存抽取历史，同一作者另一次抽取可能再次遇到相同卡片。不同编号仍可能主题相近，继续按[来源与查重](AGENTS.md#来源与查重)检查两库。

可指定 `--today`、`--date YYYY-MM-DD` 或 `--days N`（含今天），并叠加 `--category`。用 `--random N` 或 `--limit N` 设定随机抽取数量（1–3），用 `--help` 查类别。标准输出为 JSON 数组。无匹配返回 `[]`，接口异常或超时也返回 `[]` 并在标准错误提示。参数错误退出码为 2。离线测试运行 `node --test tests/radar.test.mjs`。

## 统一展示版式

- 全部正式作品及隔离试验统一沿用 Crest Slider 的站点模板（`build.mjs`、`site.css`、`site.js`）。保留左文右演示的版式、字体、按钮和留白。Dot／Muse 作品库按最新顺序连续展示可互动的控件，左侧分类 Tab 直接筛选演示（不另列重复目录），使用方法仅在控件详情页展示。组件按需加载，提供全站统一的明暗模式切换（记住选择）。移动端分类横向滚动。
- 维护公共导航、搜索、收藏、弹窗、调参及代码区时，沿用现有编辑风格、字体层级、间距、分隔线、品牌蓝与明暗变量。同类操作的悬停、聚焦、选中和展开反馈一致，过渡轻盈。公共样式只作用于本站框架，作品独立决定造型、字体、颜色和动作。
- 主展示页与普通 HTML 演示由统一模板生成，组件仅提供 React 与自定义元素入口。旧有独立页面源码保留作参考，不再作为公共展示模板。隔离试验使用 `trials.json`，不计入正式目录。

## 共享图片

[海岸一日](assets/photos/README.md) 收录五张 1080 × 720 的写实风格生成图，共约 0.51 MB。示例见 [Rail Atlas](trials/dot-ten/rail-atlas/README.md) 和 [Lane Scrub](trials/muse-lane-scrub/README.md)。图片按 URL 复用，不随嵌入脚本重复分发。运行 `node tests/photos.cjs` 检查预览、控件交互、图片解码和历史入口。

## 通用图标

站点公共界面使用 [Lucide React](https://lucide.dev/guide/react)，由 [icons.mjs](icons.mjs) 在构建时生成内联 SVG，颜色跟随文字。站点链接图标可用 15–16px，独立操作可用 18–20px，默认描边 1.8。Dot 和 Muse 的作品按控件风格自由选择图标，详见[作者总规范](AGENTS.md#选题与交付)。

选用 Lucide 的组件可按名称导入，例如 `import { Eye } from "lucide-react"`，配合 `<Eye size={18} strokeWidth={1.8} aria-hidden="true" />` 或共享的 `<Glyph icon={Eye}/>`。仅图标按钮要有可访问名称。

复制使用 Lucide 的 React 源码时运行 `npm install lucide-react`。HTML 嵌入已包含所需图标。构建时从依赖中读取 [许可文本](https://lucide.dev/license)，写入静态页面及使用此包的脚本。自行打包分发时也要保留相应许可。构建后运行 `node tests/icons.cjs` 检查主题、收藏和独立组件。

## 在线调参与检索

在 Dot 或 Muse 作品库点击侧栏 CATEGORIES 或按 Ctrl/Cmd + K 打开搜索与收藏。支持按名称、描述、效果标签或作者搜索，星标收藏保存在当前浏览器。试验结果单独标注。运行预览后打开 `/line-reveal/`，或直接打开构建后的 `dist/line-reveal/demo.html`。在演示下方直接编辑文字、选择方向、拖动时间滑杆。演示与两种代码同步更新。预览宽度受所在列宽度限制。分享配置会将文字和参数编码在链接片段中，仅使用可分享的内容。本机链接只有在对方可访问同一页面时才能使用。

**列表页快速体验（两库共用）**　可直接操作时只保留必要提示。无直接入口的作品在 `playground.gallery` 声明必要的操作。例如 `{"replay":true}` 调用 HTML 元素公开的 `replay()`。`{"fields":["offset"]}` 从现有字段选择滑杆。`{"fields":["status","progress"],"when":{"progress":{"status":"working"}}}` 只在进行中显示进度。当前快速面板支持 range/select，合并已有 data-props，不改动本体其他数据。避免完整编辑器、重复控件和多余说明。用 `python tests/gallery-quick.py` 实测现有范例（可设置 CHROMIUM 路径），新增作品亦需验证真实列表交互。

- 参考 [Line Reveal](trials/line-reveal/README.md) 及 [catalog.json](catalog.json) 中的 playground 声明。默认详情和 HTML 演示始终沿用原模板。「调整效果」在同一页的演示与使用方法之间默认展开。直接更新原演示，禁止照搬其他站点的调参页面或要求用户进入子页。
- component 对应同名 React 文件的具名导出，tag 是自定义元素名。files 按组件 TSX、样式、其他源码排列。dependencies 描述运行要求。fields 支持 text、select、range，设置 key、label、默认值和范围或选项，presets 仅覆盖指定字段。新增字段类型要同时打通构建校验、渲染、代码生成和测试。
- 连续调节默认原位更新。仅结构变化确需重播时为字段标记 `remount: true`，仅预览宽度改变需要重播时启用 `replayOnResize`。分享链接与代码只传可序列化参数，文本转义和两种独立片段的实测要求见[三处实测](AGENTS.md#三处实测)。
- 调参区的 `select` 字段用带文字的单选按钮组呈现，保留方向键操作。方向和动静状态带图标。配色选项可声明 `swatches`，按选项键提供底色、线条色和强调色三个六位十六进制色值，见 [Tideprint](trials/tideprint/README.md)。使用 `swatchStyle: "blocks"` 直接显示色块，避免借用不相关的效果图案（如 Prism Glass）。验收时检查选中反馈、键盘焦点、手机触控、明暗模式与代码同步。
- [playground.mjs](playground.mjs) 生成界面，[site.js](site.js) 维护当前配置及两种代码。React 演示在 `#demo` 监听 `md-preview`，用 `event.detail` 渲染当前配置，仅当 `event.replay` 为真时显式重播。HTML 监听 `data-props` 更新，并实现 `replay()`。回调留在宿主代码。
- 共享嵌入 `defineWidget` 现在将 `data-props` 与 `el.setProps(next)` 视为原位更新，保留组件内部状态。更新默认值并复位请用 `el.props = next` 或 `el.setProps(next, true)`，保留配置重建请用 `el.replay()`。演示入口从 `components/shared/demo-shell.tsx` 导入 `mountExamples`。
- 构建后可运行 `node tests/continuity.cjs` 检查连续输入与重播，`node tests/embed-regression.cjs` 检查旧路径、独立嵌入和离屏恢复。
- 完成构建后用 `node tests/playground.cjs` 验证独立页面接入、预设、分享、收藏和复用。需能通过 NODE_PATH 加载 Playwright，并已安装 Edge。新旧版截图可分别运行 `node tests/compare-stages.cjs before` 与 `node tests/compare-stages.cjs after`，保存在 node_modules/.review。

### 本地只读 MCP

`npm run build` 输出 dist/components.json。客户端以 node 为命令、仓库中 mcp.mjs 的绝对路径为唯一参数启动 [stdio 服务](mcp.mjs)，无需额外依赖。服务只读取构建索引及对应 README，不修改客户端配置。协议参考 [MCP 工具](https://modelcontextprotocol.io/specification/2025-11-25/server/tools) 和 [stdio 传输](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)。

- `search_components` 接收 query，按关键词查询，空串列出全部，trial 区分试验和正式作品。
- `get_component` 接收 slug，返回相对路径、接入说明、两种示例及可用参数。目录改动后重新构建索引。

## 添加组件

按[同源交付](AGENTS.md#同源交付)准备组件和目录记录。`react` 示例体现关键 Props。分类沿用 [build.mjs](build.mjs) 的 `categories`，每件作品按主要用途选一个，其他特征用标签补充。

| ID | 分类 | ID | 分类 |
| --- | --- | --- | --- |
| `type` | 文字与排版 | `fx` | 背景与视觉特效 |
| `inputs` | 按钮与输入 | `physics` | 手势与交互操作 |
| `layout` | 导航与布局 | `scroll` | 滚动与动效容器 |
| `cards` | 卡片与内容展示 | `feedback` | 状态与反馈 |
| `media` | 图片与媒体 | `data` | 数据与可视化 |

构建后，正式作品在 `dist/<slug>/`，隔离试验在 `dist/trials/<slug>/`。核对 `index.html`、`demo.html` 及 demo/embed 的 JS 与 CSS。按[创意选题与验收](#创意选题与验收)验证，提交后由 GitHub Actions 构建并发布 `dist` 到 Pages。
