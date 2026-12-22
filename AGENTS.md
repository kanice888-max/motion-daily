# Motion Daily · 作者总规范

新增或改版 UI 动效组件时，先读本文件，再读 [design.md](design.md)、[README.md](README.md) 与各自任务书（Dot 任务书 / [MUSE.md](MUSE.md)）。

## 五条铁律（双轨制 · 实用底线 × 独立品质）

1. **双轨制选题（均可独立商用，禁止搬运源码）**：
   - **轨 A · 实用基础款（`core`，约 40%–50%）**：高频通用控件与动效容器（标签页、状态栏、弹窗、抽屉、开关、按钮、文字/数字原语等），注重精致手感、形态变体、无障碍与开箱即用。
   - **轨 B · 原创机制款（`original`，约 40%–50%）**：同样落在真实高频槽位上，但用区别于现有主流组件库的原创交互/物理机制解决真实操作痛点（如 `Crest Slider`、`Clasp Confirm`、`Spine Index`），让动效真正参与操作逻辑。
   - 纯脑洞、强剧情或难复用的实验只进 `trials/`，不混入正式目录。
2. **数据与 UI 解耦**：正式库禁止 0 Props 组件。示例文案、示例数组和模拟定时器（如 `setInterval` 假进度、假失败）只能放在 `demo.tsx`。组件必须属于以下接口模式之一：`children` 容器型 / 受控与非受控控件型（`value` + `defaultValue` + `onChange`） / 数据驱动型（`items` 或 `steps` + 回调） / 文本与数值原语型。
3. **可换肤而非写死海报**：保留作用域隔离（不污染宿主页面），但颜色、表面色、边框、文字色与圆角须通过带默认值的 scoped CSS 变量暴露，并在作品 README 中说明。允许有鲜明签名感，但宿主覆盖少量变量即可融入浅/深色产品。
4. **先定槽位，再定向联网调研**：不强制每天盲搜今日热点。先选定当日槽位与轨道，再定向联网查 6 大标杆库（Animate UI、Motion-Primitives、Magic UI、Cult UI、React Bits、Fancy Components）与成熟产品（Linear / Vercel / Raycast / Stripe），用于 **API 校准、查重避坑与痛点定位**；Codrops / Awwwards / Web 新特性按需沉淀为手感与灵感池。
5. **发布前四道否决题（任一答“否”不得加入正式 `catalog.json`）**：
   - **换数据测试**：将演示数据替换为另一行业（SaaS / 电商 / 内容平台 / AI 工具）后，交互逻辑与视觉结构依然成立。
   - **三插槽测试**：在 README 中列出至少 3 个真实产品里明天就能放进去的页面位置。
   - **零改码接入**：只看 TypeScript Props 定义，无需修改组件内部源码即可接入真实状态、数据与回调。
   - **轨道校验**：标明 `core` 或 `original`。`core` 须独立编写且完成度扎实；`original` 须与 6 大参考站及仓库历史无同质撞脸，且能一句话说清原创机制如何参与操作逻辑。

## 交付与验收

- `demo.tsx` 与 `README.md` 最小示例须使用**两套不同业务数据**验证复用性。
- 动效优先 `transform` / `opacity` / `clip-path`，短 spring 或强 ease-out，支持中断接续、键盘/触屏与 `prefers-reduced-motion: reduce`。
- 发布前按 [design.md](design.md) 第 5 节用真实 React 与 HTML 页面完成验收，在作品 README 记录设计取舍、实际问题与复测结果。
