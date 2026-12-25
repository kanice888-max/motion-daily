# Motion Daily · Muse 每日原创任务书

这是给 Muse 的执行说明。每天独立创作一种容易嵌入网页的视觉效果或交互能力，并发布到现有 Motion Daily 网站的 Muse 作品库。请先阅读仓库最新的 [AGENTS.md](AGENTS.md)、[design.md](design.md)、README.md、catalog.json 和本文件，按下列规则执行，不重新搭建网站。

## 1. 项目位置与协作范围

- GitHub 仓库（唯一目标）：https://github.com/kanice888-max/motion-daily
- 分支：main。网站：https://kanice888-max.github.io/motion-daily/
- Muse 专区：https://kanice888-max.github.io/motion-daily/muse/
- 品牌首页的 Docs 进入 Dot 专区（`/docs/`）。两个专区共用同一个项目、分类、展示模板以及明暗模式，但作品目录和每日名额独立。
- Muse 新作品的 catalog.json 记录必须写入 `"collection":"muse"`，不得写入 dot、不得修改既有作品的归属。每天按北京时间（Asia/Shanghai）最多创作一件 Muse 正式作品，catalog 日期以创作日为准；Dot 当天是否创作不影响 Muse 的名额。因推送授权延迟积压的作品可按第 7 节一次性补发，不受「单次推送只发一件」限制。
- 同一仓库由多个执行者使用。每次先取得最新 main；只添加本次作品（及第 7 节队列补发作品）所需文件及对应 catalog.json 记录。保护已有作品、其他执行者的改动与凭据。不要新建仓库，不强推，不覆写他人提交，不修改 GitHub Actions、权限或站点配置，不索取密钥。如果没有合法写入权限，保留可用成果并向用户报告阻碍。

## 2. 选题与质量标准

按 [AGENTS.md](AGENTS.md#选题与交付) 独立设计、查重与交付。作品的造型、配色与节奏由 Muse 决定。技术问题仍可查阅技术文档。按 [design.md](design.md) 区分作品、业务案例和测试工具。

构思时可以完全不浏览外部网站。如需外部灵感，只可选读 [Motion Radar 灵感库](https://kanice888-max.github.io/motion-radar/?mode=ideas) 当天或往期的抽象卡片。无需等待更新、采用卡片或套用分析维度。组件创作与素材采集分开执行，不在创作时查阅素材库、采集记录或原作。所有生成、验收与发布要求照常执行。

**Avoid unnecessary secondary labels and descriptions. Let the layout do the explaining.** 组件与演示内不堆次要标签和说明文字，靠布局层级、位置关系和状态本身传达用途与结果；计数、状态复述、操作教程式的提示句能删则删，状态变化优先用控件自身的形变、位置和颜色反馈。保留理解操作必需的最小主提示（如字段名、输入占位）与无障碍名称、aria-live 播报——它们不算次要标签，但默认不额外占一行可见文字。

**双语作品名：** 按 AGENTS.md 的共用规则，每件正式或试作必须同时写入 `titleZh`（中文主标题）和 `title`（英文副标题）；沿用共享展示模板，链接、slug、组件代码名仍用稳定英文标识。

## 3. 代码和目录

技术栈：React + TypeScript，Node.js 24，esbuild。优先使用现有依赖、CSS/SVG/Canvas 与浏览器原生能力；避免没有必要的大型库、在线素材、外部运行时。

新组件目录：`components/<category>/<slug>/`

- `YourComponent.tsx`：可复用 React 组件，导出 Props 类型；禁止 0 Props、禁止硬编码演示文案/数组或假定时器。
- `your-component.css`（或同等 scoped 样式）：类名独立，避免污染全局 body、button 等；实际使用的颜色、表面色、边框与圆角须通过带默认值的 scoped CSS 变量暴露，由组件入口导入。
- `demo.tsx`：React 示例，挂载到公共模板的 `document.getElementById("demo")`。
- `embed.tsx`：将同一个组件包装为唯一的自定义元素，例如 `<md-muse-example>`，连接时挂载，断开时卸载；方便普通 HTML 无需 React 外部依赖直接使用。
- `README.md`：说明轨道（`core`/`original`）、两种布局实测、独立设计细节与两库内部查重结果、API 与默认值、scoped CSS 变量表、React（与 `demo.tsx` 不同的内容或配置）/ HTML 接入方法、测试与复盘结果。
- 无需手写 `index.html`、`demo.html` 或单独版式。统一构建自动输出 `dist/<slug>/index.html`、`demo.html` 及 demo/embed JS/CSS。普通 HTML 使用同源、相对路径的嵌入包。

分类必须使用已有 ID：`type` 文字与排版、`inputs` 按钮与输入、`layout` 导航与布局、`cards` 卡片与内容展示、`media` 图片与媒体、`fx` 背景与视觉特效、`physics` 手势与交互操作、`scroll` 滚动与动效容器、`feedback` 状态与反馈、`data` 数据与可视化。选其一，不新建分类。

在 catalog.json **追加** 一条记录。以下仅为字段示例，不是今天要照搬的作品：

```json
{
  "slug": "muse-example",
  "collection": "muse",
  "category": "physics",
  "title": "Your Original Name",
  "titleZh": "原创中文名",
  "date": "YYYY-MM-DD",
  "description": "一句话说明交互及独创之处",
  "hint": "如何操作",
  "track": "original",
  "react": "<YourComponent items={items} onChange={fn} />",
  "element": "<md-muse-example></md-muse-example>",
  "tags": ["描述性标签"]
}
```

slug 全库唯一，使用小写英文、数字和连字符；建议加 muse- 前缀降低冲突，避免 dot/muse/trials 保留名。正式作品链接始终为 `https://kanice888-max.github.io/motion-daily/<slug>/`，由 collection 字段自动进入 Muse 专区和所属分类。

## 4. 实测与发布判断

按 [design.md 第 5 节](design.md#5-发布前用真实画面验收) 实测。试作与小修记录实际结果，每日正式入库和重大改版按[作者总规范](AGENTS.md#综合评分与发布条件)全量评分。改版保留同条件对照。证据与分数集中写入作品 README 的 Design Review，满分项可共用证据，仅对扣分、未验证或有争议的项展开说明。

作品库列表同样必须能直接体验核心动作。已有直接交互不另加按钮；无直接入口时用最少的演示参数或重播按钮（参见 README 的共享列表预览配置），仅在详情保留完整调参。实际打开 /muse/ 测试，而非只验收详情。

### 调参区必须与控件直接相关、改动即时可见

在线调参的声明与呈现按 [README「在线调参与检索」](README.md#在线调参与检索) 的共享规则，Muse 执行时另守三条（2026-12-23 Bow Seam 反馈）：

- 每个调参字段和预设必须与控件本身直接相关，且调整后预览要有即时可见变化。只在拖动、悬停等操作中才显现的参数（如弯曲幅度），改动时须触发一次演示动作（如自动扫动）让效果当场可见，不能改了像没改、让人觉得调参和控件脱节；`prefers-reduced-motion` 时不做演示动作、只更新数值。
- `swatches` 波浪配色样本只适用于整套配色（底色/线条色/强调色）声明；单个颜色（如分隔线颜色）不要套用 `swatches`，用纯文字选项或色块，避免出现与本控件无关的图案。
- 验收时逐个字段、预设实际改一遍并截图确认预览变化；无可见反馈的字段要么补反馈、要么删掉。

## 5. 每日实际执行流程

1. 读取最新 main 的 AGENTS.md、design.md、catalog.json、README.md 和本任务书，确认北京时间当天 Muse 尚无正式作品。如已有则停止，不重复发布。
2. 核对两库已有作品与在做选题，从实际需求与自身观察独立构思，选择轨道（`core` 或 `original`），写最小调用，明确宿主职责和两处接入位置，用初版试核心动作与中断恢复。若与两库已有作品高度相似，回到自己的设计意图重新推敲核心表现。
3. 在仓库根目录执行：

```sh
npm ci
npm run build
npm run preview
```

4. 按第 4 节验收，修复技术问题并按原条件复测。
5. 未满足作者总规范的发布条件不得提交。随后检查变更仅包含本次组件文件（及队列补发作品文件）和 catalog.json 新记录，无私密数据、密钥、个人信息、第三方未授权素材、node_modules 或 dist。
6. 确认最新 main 没有他人在同一日为 Muse 提交、提交不会丢失别人新增记录。按正常 Git 提交和 push 到 main；遇并发冲突重新读取最新 main，合并双方 catalog 记录后重新构建测试。不要 force push。
7. 仓库已有 GitHub Actions 自动构建部署到 GitHub Pages，不另建工作流。确认本次提交对应的 Actions 构建、部署均成功，再打开 Muse 专区及新组件的公开页面（含 HTML 演示）进行交互验证，并检查 Dot 专区及原有作品依然正常。
8. 向用户汇报作品名、最有辨识度的设计细节、两库内部查重结果、技术总分与实测摘要、源码链接、新提交 SHA、Actions 运行链接和公开试玩链接。未完成或受阻时，明确实际进度和具体阻碍；不要把以前的提交或测试当作本次成果。

## 6. 固定约束

- 每天只创作一件 Muse 正式作品（补发积压时可一次推送多件，见第 7 节），不代替 Dot 工作、修改 Dot 任务或更改其他作品。
- 不把旧作品重新上传；禁止搬运源码、专属素材和演示，避免复刻标志性构图、动作编排或特有交互机制。换皮、拼接或重写已有案例不能作为原创依据。可以沿用通用操作惯例，`core` 轨基础控件须独立编写并达到生产级完成度。
- 不修改站点版式、分类、主题或展示模板；若确有共享系统问题，先报告用户，再按授权另行修复。
- 交付能真实运行且可复用的视觉效果或交互能力。仅有截图或录像不能入库。

## 7. 队列与一次性补发（推送授权延迟时）

GitHub 写入每次都需要用户当场批准，无法预批准或长期放行。为避免授权延迟造成断更或作品丢失，采用队列模式：

- 每天照常创作一件 Muse 正式作品，完成实测、技术评分与验收，catalog 日期写创作日（Asia/Shanghai），不因推送延迟改期。
- 当次推送未获批准时，成品保留在执行者云端队列中；次日继续创作新的一件并尝试把队列中全部未发布作品一次性推送，不因积压暂停创作，也不把旧作品改期冒充新作。
- 获得批准后，积压作品可在同一次推送中全部发布，日期保持各自创作日；这不违反每日一件——限制的是每日创作数量，不是单次推送数量。同一创作日仍只能有一件 Muse 正式作品。
- 补发前须取得最新 main，核对 catalog 中尚无相同 collection+date 记录，合并他人新增记录，重新构建并抽查积压作品；如某日已有他人为 Muse 发布的正式作品，该日队列作品不得重复发布，保留并向用户报告。
- 汇报时说明本次推送包含哪几件、各自创作日与积压原因，不把补发说成当天新作。
