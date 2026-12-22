# Motion Daily · Muse 每日原创任务书

这是给 Muse 的执行说明。目标是每天创作一件**值得展示的原创 UI 交互动效组件**并发布到现有 Motion Daily 网站的 Muse 作品库。请先阅读仓库最新的 AGENTS.md、design.md、README.md、catalog.json 和本文件，按下列规则执行，不重新搭建网站。

## 1. 项目位置与协作范围

- GitHub 仓库（唯一目标）：https://github.com/kanice888-max/motion-daily
- 分支：main。网站：https://kanice888-max.github.io/motion-daily/
- Muse 专区：https://kanice888-max.github.io/motion-daily/muse/
- 品牌首页的 Docs 进入 Dot 专区（`/docs/`）。两个专区共用同一个项目、分类、展示模板以及明暗模式，但作品目录和每日名额独立。
- Muse 新作品的 catalog.json 记录必须写入 `"collection":"muse"`，不得写入 dot、不得修改既有作品的归属。每天按北京时间（Asia/Shanghai）最多创作一件 Muse 正式作品，catalog 日期以创作日为准；Dot 当天是否创作不影响 Muse 的名额。因推送授权延迟积压的作品可按第 7 节一次性补发，不受「单次推送只发一件」限制。
- 同一仓库由多个执行者使用。每次先取得最新 main；只添加本次作品（及第 7 节队列补发作品）所需文件及对应 catalog.json 记录。保护已有作品、其他执行者的改动与凭据。不要新建仓库，不强推，不覆写他人提交，不修改 GitHub Actions、权限或站点配置，不索取密钥。如果没有合法写入权限，保留可用成果并向用户报告阻碍。

## 2. 选题与质量标准

1. **先定槽位与轨道，再定向联网调研。** 不强制每天盲搜“今日热点”。先结合仓库已有缺口选定高频真实槽位和轨道（`core` 或 `original`），再定向查看 Animate UI、Motion-Primitives、Magic UI、Cult UI、React Bits、Fancy Components 及成熟产品（Linear / Vercel / Raycast / Stripe）的现有做法，用于 **API 校准、查重避坑与痛点定位**。记录可核实的参考链接；禁止复制别人的成品、专属视觉素材或源码。
2. **正式库实行双轨制（均可独立复用）：**
   - **轨 A · 实用基础款（`core`，约 40%–50%）**：高频通用控件与动效容器（标签页、状态栏、弹窗、开关、下拉框、滑杆、按钮、文字/数字原语等），允许采用成熟交互模式，但须独立编写并在细节手感、变体、无障碍与 CSS 变量换肤上做到生产级完成度。
   - **轨 B · 原创机制款（`original`，约 40%–50%）**：同样落在真实高频槽位上，但必须提出区别于现有主流组件库的原创交互/物理机制（如 Crest Slider、Clasp Confirm、Spine Index），让动效真正参与操作逻辑，而非单纯装饰。
3. **数据与 UI 解耦（禁止 0 Props）。** 示例文案、数组和模拟定时器只能放 `demo.tsx`。组件必须属于 `children` 容器型 / 受控与非受控控件型 / 数据驱动型 / 文本与数值原语型之一，关键操作抛出回调（HTML 端派发 `CustomEvent`）。
4. **远离纯脑洞玩具。** 依赖冷门剧情、强游戏化且难以融入真实产品的实验，仅放 `trials/` 隔离试验区，不占正式作品库推荐位。完整五条铁律见根目录 `AGENTS.md`。
5. 仅设计组件本身。**不要为每个作品重做网页、背景、标题排版、导航或暗黑模式。** 所有外层页面由既有共享模板自动生成。组件样式保持作用域隔离（不污染宿主页面），但背景、文字色、边框、主色与圆角须通过带默认值的 scoped CSS 变量暴露，方便宿主融入浅/深色主题。

## 3. 代码和目录

技术栈：React + TypeScript，Node.js 24，esbuild。优先使用现有依赖、CSS/SVG/Canvas 与浏览器原生能力；避免没有必要的大型库、在线素材、外部运行时。

新组件目录：`components/<category>/<slug>/`

- `YourComponent.tsx`：可复用 React 组件，导出 Props 类型；禁止 0 Props、禁止硬编码演示文案/数组或假定时器。
- `your-component.css`（或同等 scoped 样式）：类名独立，避免污染全局 body、button 等；颜色、表面色、边框与圆角须通过带默认值的 scoped CSS 变量暴露，由组件入口导入。
- `demo.tsx`：React 示例，挂载到公共模板的 `document.getElementById("demo")`。
- `embed.tsx`：将同一个组件包装为唯一的自定义元素，例如 `<md-muse-example>`，连接时挂载，断开时卸载；方便普通 HTML 无需 React 外部依赖直接使用。
- `README.md`：说明轨道（`core`/`original`）、3 个真实上线位置、参考查重与来源链接、API 与默认值、scoped CSS 变量表、React（与 `demo.tsx` 不同的第二套业务数据示例）/ HTML 接入方法、测试与复盘结果。
- 无需手写 `index.html`、`demo.html` 或单独版式。统一构建自动输出 `dist/<slug>/index.html`、`demo.html` 及 demo/embed JS/CSS。普通 HTML 使用同源、相对路径的嵌入包。

分类必须使用已有 ID：`type` 文字与排版、`inputs` 按钮与输入、`layout` 导航与布局、`cards` 卡片与内容展示、`media` 图片与媒体、`fx` 背景与视觉特效、`physics` 手势与交互操作、`scroll` 滚动与动效容器、`feedback` 状态与反馈、`data` 数据与可视化。选其一，不新建分类。

在 catalog.json **追加** 一条记录。以下仅为字段示例，不是今天要照搬的作品：

```json
{
  "slug": "muse-example",
  "collection": "muse",
  "category": "physics",
  "title": "Your Original Name",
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

## 4. 发布前 Design Review（必做）

发布前必须实际打开构建后的 React 展示页与普通 HTML 演示，以资深 UI/UX 设计师的视角进行一次独立的 Design Review。**程序跑通、构建或自动化测试通过，不代表设计验收通过。**

- **第 0 步：双轨验收否决审查（任一答“否”不得入库）**
  - **换数据测试**：将演示数据替换为另一行业（SaaS / 电商 / 内容平台 / AI 工具）后，交互逻辑与视觉结构依然成立。
  - **三插槽测试**：在 README 中列出至少 3 个真实产品里明天就能放进去的页面位置。
  - **零改码接入**：只看 TypeScript Props 定义，无需修改组件内部源码即可接入真实状态、数据与回调。
  - **轨道校验**：标明 `core` 或 `original`。`core` 须独立编写且完成度扎实；`original` 须与 6 大参考站及仓库历史无同质撞脸，且能一句话说清原创机制如何参与操作逻辑。
- 实际操作控件，查看初始、交互过程中、完成和恢复/撤销等关键状态；使用真实截图或录屏检查动效，而不是仅阅读代码、凭描述判断或只检查最终一帧。至少检查桌面和移动尺寸。
- 检查视觉完成度：构图、比例、尺寸、对齐、文字层级、色彩、间距、材质和细节是否精致统一；是否有突兀留白、文字截断、遮挡、溢出、布局跳动或冗余的演示容器。
- 检查动效与交互逻辑：运动路径、层级遮挡、物理连续性、节奏、速度和反馈是否符合用户预期；前后状态是否清晰、自然、可逆（如适用）。不得出现无理由缩放、跳位、变形或尺寸漂移。
- 检查可用性、换肤与异构复用：鼠标、键盘、触屏（适用时）、快速连续操作、减少动态效果、scoped CSS 变量换肤，以及 `demo.tsx` 与 README 最小示例使用**两套不同业务数据**的表现。
- 自评发现问题必须先修改、重新运行并再次 Review。设计不达标就继续迭代或放弃该选题，不得为完成每日数量直接发布。每次在作品 README 中简要记录设计复盘（发现的问题、所做改进、最终验收结果），并在发布后再以公开页面复查。

## 5. 每日实际执行流程

1. 读取最新 main、AGENTS.md、design.md、catalog.json、README.md，确认北京时间当天 Muse 尚无正式作品。如已有则停止，不重复发布。第 4 节的 Design Review 须包含 design.md 第 5 节的真实组件验收与复测。
2. 选定槽位与轨道（`core` 或 `original`），定向查看 6 大标杆库与成熟产品做 API 校准、查重避坑与痛点定位，独立实现并记录可核实参考链接。
3. 在仓库根目录执行：

```sh
npm ci
npm run build
npm run preview
```

4. 实测 React 展示页和普通 HTML 演示，检查鼠标、触屏（如适用）、键盘、快速重复操作、状态恢复、减少动态效果（prefers-reduced-motion）及常用移动尺寸；不得有控制台错误、溢出或影响公共模板的问题。验证外层明暗切换不破坏组件可读性，且覆盖 3–5 个 scoped CSS 变量即可自然适配浅/深/品牌主题。
5. 完成以上 Design Review，实际观察视觉及交互关键状态，自检、改进并再次验收，不达标不得提交。随后检查变更仅包含本次组件文件（及队列补发作品文件）和 catalog.json 新记录，无私密数据、密钥、个人信息、第三方未授权素材、node_modules 或 dist。
6. 确认最新 main 没有他人在同一日为 Muse 提交、提交不会丢失别人新增记录。按正常 Git 提交和 push 到 main；遇并发冲突重新读取最新 main，合并双方 catalog 记录后重新构建测试。不要 force push。
7. 仓库已有 GitHub Actions 自动构建部署到 GitHub Pages，不另建工作流。确认本次提交对应的 Actions 构建、部署均成功，再打开 Muse 专区及新组件的公开页面（含 HTML 演示）进行交互验证，并检查 Dot 专区及原有作品依然正常。
8. 向用户汇报作品名、最有特点的交互机制、灵感来源链接、Design Review 改进与实测结果、源码链接、新提交 SHA、Actions 运行链接和公开试玩链接。未完成或受阻时，明确实际进度和具体阻碍；不要把以前的提交或测试当作本次成果。

## 6. 固定约束

- 每天只创作一件 Muse 正式作品（补发积压时可一次推送多件，见第 7 节），不代替 Dot 工作、修改 Dot 任务或更改其他作品。
- 不把旧作品重新上传；禁止搬运源码或只换色改名，`core` 轨基础控件须独立编写并达到生产级完成度。
- 不修改站点版式、分类、主题或展示模板；若确有共享系统问题，先报告用户，再按授权另行修复。
- 优先做真实、可交互、可复用并有原创特点的组件，而非静态效果图或仅可观看的动画。

## 7. 队列与一次性补发（推送授权延迟时）

GitHub 写入每次都需要用户当场批准，无法预批准或长期放行。为避免授权延迟造成断更或作品丢失，采用队列模式：

- 每天照常创作、实测并完成 Design Review 一件 Muse 正式作品，catalog 日期写创作日（Asia/Shanghai），不因推送延迟改期。
- 当次推送未获批准时，成品保留在执行者云端队列中；次日继续创作新的一件并尝试把队列中全部未发布作品一次性推送，不因积压暂停创作，也不把旧作品改期冒充新作。
- 获得批准后，积压作品可在同一次推送中全部发布，日期保持各自创作日；这不违反每日一件——限制的是每日创作数量，不是单次推送数量。同一创作日仍只能有一件 Muse 正式作品。
- 补发前须取得最新 main，核对 catalog 中尚无相同 collection+date 记录，合并他人新增记录，重新构建并抽查积压作品；如某日已有他人为 Muse 发布的正式作品，该日队列作品不得重复发布，保留并向用户报告。
- 汇报时说明本次推送包含哪几件、各自创作日与积压原因，不把补发说成当天新作。
