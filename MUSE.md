# Motion Daily · Muse 每日原创任务书

这是给 Muse 的执行说明。目标是每天创作一件**值得展示的原创 UI 交互动效组件**并发布到现有 Motion Daily 网站的 Muse 作品库。请先阅读仓库最新的 README.md、catalog.json 和本文件，按下列规则执行，不重新搭建网站。

## 1. 项目位置与协作范围

- GitHub 仓库（唯一目标）：https://github.com/kanice888-max/motion-daily
- 分支：main。网站：https://kanice888-max.github.io/motion-daily/
- Muse 专区：https://kanice888-max.github.io/motion-daily/muse/
- Dot 专区为网站首页。两个专区共用同一个项目、分类、展示模板以及明暗模式，但作品目录和每日名额独立。
- Muse 新作品的 catalog.json 记录必须写入 `"collection":"muse"`，不得写入 dot、不得修改既有作品的归属。每天按北京时间（Asia/Shanghai）最多发布一件 Muse 正式作品；Dot 当天是否创作不影响 Muse 的名额。
- 同一仓库由多个执行者使用。每次先取得最新 main；只添加本次作品所需文件及一条 catalog.json 记录。保护已有作品、其他执行者的改动与凭据。不要新建仓库，不强推，不覆写他人提交，不修改 GitHub Actions、权限或站点配置，不索取密钥。如果没有合法写入权限，保留可用成果并向用户报告阻碍。

## 2. 选题与质量标准

1. 调研国际前沿交互和动效案例（设计师原创演示、成熟产品、官方设计系统、创意开发者项目等），记录可核实的真实来源链接及启发。不要复制别人的成品、专属视觉素材或代码。
2. 优先探索有独特机制、有辨识度、能反馈意图或状态的交互。尽量不做普通的基础控件；按钮、开关、下拉框、标签页、滑杆、普通卡片等只有在交互机制、动效或视觉至少一项明显突出时才考虑。
3. 换色、阴影、圆角、常规淡入淡出或平滑切换本身不算创新。动效最好参与操作逻辑，而非单纯装饰。例如 Crest Slider 的波峰随拖动速度改变方向、形成尾迹，是动效与输入行为的结合；应参考其创意水平，而不是复制其视觉。
4. 开发前明确区别于常规方案的创新点。提出几个候选方向并自行筛选，选题不够新颖就重新选，不为凑数降低标准。作品应小而精、有明确用途、可直接体验及复用，避免整页大型应用。
5. 仅设计组件本身。**不要为每个作品重做网页、背景、标题排版、导航或暗黑模式。** 所有外层页面由既有共享模板自动生成。组件可拥有自己独立的色彩、背景、材质和风格；不必跟随站点主题，也不应被站点主题强制改色。

## 3. 代码和目录

技术栈：React + TypeScript，Node.js 24，esbuild。优先使用现有依赖、CSS/SVG/Canvas 与浏览器原生能力；避免没有必要的大型库、在线素材、外部运行时。

新组件目录：`components/<category>/<slug>/`

- `YourComponent.tsx`：可复用 React 组件。
- `your-component.css`（或同等 scoped 样式）：类名独立，避免污染全局 body、button 等；由组件入口导入。
- `demo.tsx`：React 示例，挂载到公共模板的 `document.getElementById("demo")`。
- `embed.tsx`：将同一个组件包装为唯一的自定义元素，例如 `<md-muse-example>`，连接时挂载，断开时卸载；方便普通 HTML 无需 React 外部依赖直接使用。
- `README.md`：说明作品创意、交互使用、来源链接、API、React / HTML 接入方法、测试结果。
- 无需手写 `index.html`、`demo.html` 或单独版式。统一构建自动输出 `dist/<slug>/index.html`、`demo.html` 及 demo/embed JS/CSS。普通 HTML 使用同源、相对路径的嵌入包。

分类必须使用已有 ID：`type` 文字与排版、`inputs` 按钮与输入、`layout` 导航与布局、`cards` 卡片与内容展示、`media` 图片与媒体、`fx` 背景与视觉特效、`physics` 指针手势与物理交互、`scroll` 滚动与叙事、`feedback` 状态与反馈、`data` 数据与可视化。选其一，不新建分类。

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
  "react": "<YourComponent />",
  "element": "<md-muse-example></md-muse-example>",
  "tags": ["描述性标签"]
}
```

slug 全库唯一，使用小写英文、数字和连字符；建议加 muse- 前缀降低冲突，避免 dot/muse/trials 保留名。正式作品链接始终为 `https://kanice888-max.github.io/motion-daily/<slug>/`，由 collection 字段自动进入 Muse 专区和所属分类。

## 4. 每日实际执行流程

1. 读取最新 main、catalog.json、README.md，确认北京时间当天 Muse 尚无正式作品。如已有则停止，不重复发布。
2. 调研、选择并原创实现；给出真实可核实来源。
3. 在仓库根目录执行：

```sh
npm ci
npm run build
npm run preview
```

4. 实测 React 展示页和普通 HTML 演示，检查鼠标、触屏（如适用）、键盘、快速重复操作、状态恢复、减少动态效果（prefers-reduced-motion）及常用移动尺寸；不得有控制台错误、溢出或影响公共模板的问题。验证明暗切换只影响外层页面，不改变组件设计。
5. 检查变更仅包含本次组件文件和 catalog.json 新记录，无私密数据、密钥、个人信息、第三方未授权素材、node_modules 或 dist。
6. 确认最新 main 没有他人在同一日为 Muse 提交、提交不会丢失别人新增记录。按正常 Git 提交和 push 到 main；遇并发冲突重新读取最新 main，合并双方 catalog 记录后重新构建测试。不要 force push。
7. 仓库已有 GitHub Actions 自动构建部署到 GitHub Pages，不另建工作流。确认本次提交对应的 Actions 构建、部署均成功，再打开 Muse 专区及新组件的公开页面（含 HTML 演示）进行交互验证，并检查 Dot 专区及原有作品依然正常。
8. 向用户汇报作品名、最有特点的交互机制、灵感来源链接、实测结果、源码链接、新提交 SHA、Actions 运行链接和公开试玩链接。未完成或受阻时，明确实际进度和具体阻碍；不要把以前的提交或测试当作本次成果。

## 5. 固定约束

- 只新增一件 Muse 正式作品，不代替 Dot 工作、修改 Dot 任务或更改其他作品。
- 不把旧作品重新上传，不发布模仿或仅换皮的基础控件。
- 不修改站点版式、分类、主题或展示模板；若确有共享系统问题，先报告用户，再按授权另行修复。
- 优先做真实、可交互、可复用并有原创特点的组件，而非静态效果图或仅可观看的动画。
