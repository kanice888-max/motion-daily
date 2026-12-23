# Step Rail

轨道：`core` · 分类：`layout` · Muse 隔离试验（2026-12-23）

结账、开通向导、表单分步共用的步骤条。连接线随进度填充到当前步，完成节点画出对勾，当前步放大并展开一句说明，其余步骤只留编号与名称安静待着；点已完成节点可返回修改。

## 落地四问

1. **放哪**：电商结账页顶部、SaaS 开通向导侧栏、长表单（开户/入驻）分步头。
2. **谁用**：下单用户与新注册用户，每次结账/开通必经。
3. **替代什么**：静态灰字步骤列表与「第 2/4 步」纯文字——那些看不出完成了什么、能不能回去改。本件把完成、当前、待办、出错四态画在一条线上，回退入口就是已完成节点本身。
4. **为什么采用**：一个 `steps` 数组 + `value/onChange` 接入，前进由宿主流程控制（组件不允许跳步），横竖两种方向覆盖页眉与侧栏。

## 选题与候选

规则版本：仓库 `9675a58`（含 f2ac2a1 独立本体与视觉质量门槛、VISUAL_REVIEW.md）。创作前浏览 Godly 与 It's Nice That 只取抽象方向（大字排印层级、单强调色、编辑式留白），未引用任何具体作品；其余外部资料未使用。Muse 现有正式 original 4 / core 1、试验 core 1 / original 3，且无 layout 试验，故选 core · layout 平衡。

候选淘汰：分段标签页（与 Route Fork 输入类重叠）、手风琴（Fan Deck 卡片题材相近、频率低）、阅读进度条（Dot Section Reader / Scroll Shutter 已占 scroll 槽位）。步骤条两库无同机制：Spine Index 是目录索引、Section Reader 是长文跳读、Seat Ribbon 是选座，均不同。

## 最小调用

```tsx
<StepRail steps={steps} value={step} onChange={setStep} />
```

宿主负责：步骤数据、当前步状态、前进校验与每步内容。组件负责：节点/连接线/四态呈现、回退点击与方向键、窄屏标签收敛。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `steps` | `StepItem[]` | 通用四步占位 | `{id, label, description?, error?}` |
| `value` / `defaultValue` | `number` | — / `0` | 当前步（0 起），受控或非受控 |
| `onChange` | `(index, step) => void` | — | 点已完成节点回退时触发 |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 页眉横向 / 侧栏纵向 |
| `allowBack` | `boolean` | `true` | 是否允许点已完成步返回 |
| `disabled` | `boolean` | `false` | 整体禁用 |
| `label` | `string` | `"进度"` | 无障碍名称 |
| `className` / `style` | — | — | 宿主布局与变量注入 |

HTML：`<md-muse-step-rail value="1"></md-muse-step-rail>`，或 `data-props` 传 `steps/current/orientation/label`；回退派发 `step-rail-change`（`detail: {index, id}`）。

第二套数据（与 demo 结账不同）：开通向导纵向侧栏——完善资料 / 邀请成员 / 导入数据 / 开始使用，demo 内可切换实测。

## CSS 变量

| 变量 | 默认 | 用途 |
| --- | --- | --- |
| `--md-step-accent` | `#c8502e` | 当前/完成/填充色 |
| `--md-step-fg` | `#2b2620` | 主文字 |
| `--md-step-muted` | `#8d8578` | 次文字与待办节点 |
| `--md-step-track` | `#e3ddd0` | 连接线底色与节点边框 |
| `--md-step-surface` | `#fffdf8` | 节点底色 |
| `--md-step-error` | `#b3261e` | 出错步 |
| `--md-step-node` | `34px` | 节点直径 |
| `--md-step-radius` | `999px` | 节点圆角 |

## 四道否决题

1. **内容可替换**：结账四步与开通向导四步两套数据实测；长标签截断、单步 fill=100%。
2. **两种真实布局**：结账页横向页眉 + 开通向导纵向侧栏（结构不同，非只换文案），桌面与 390 均实测。
3. **零改码接入**：React Props 与 HTML `data-props`/事件均可完成回退交互，不隐藏节点、不覆盖私有样式。
4. **轨道与独立实现**：core 成熟模式独立编写；两库查重无步骤条同机制（见上）。

## Design Review

环境：本地构建预览，Chromium 桌面 1280 与 390×844，脚本 `hidden_files/testenv/check-step-rail.mjs` 18/18（推进/回退/键盘方向键/未来步禁用/纵向/深色换肤/预设三项含纵向侧栏联动/error 态/390 无溢出/触屏 tap/reduced-motion/demo.html/无控制台错误），截图 `hidden_files/test-step-rail/`。

量化评分（20 项，原始分 10/8/5/0，维度=原始和÷2）：

- 交互 30：入口预判 10、及时反馈 10、状态回调一致 10、极值空禁用失败 8（error 态已实现未在演示触发）、中断继续 10、复位外部更新 10 → 29
- 动效 25：同步 10、无卡顿闪烁 10、连续触发 8（快速连点回退填充追赶）、中途反向 10、落点稳定 10 → 24
- 布局 20：归属清楚 10、布局变化 10、长文案极值 8（长标签截断无提示）、宽窄容器 10 → 19
- 可用性 15：键盘焦点 10、触屏命中 8（节点 34px 略小于 40 建议）、名称角色 reduced-motion 10 → 14
- 工程 10：React/HTML 一致 10、换肤多实例清理 8（多实例未单独截图） → 9

**总分 95**。四道否决全过。

独立设计评审（不计分）：视觉美感可接受（单强调色、层级清楚，但形态属常见模式）；设计质感优秀（当前步光晕、画勾、说明展开节奏克制）；创意表现可接受（core 定位，亮点在当前步独占说明）；动效美感优秀（填充与画勾因果成立）。

视觉评审（独立子智能体，首轮 REVISE）后修改：调参字段与公开 API 对齐（只留 value/orientation，删 tone/label 假反馈字段）；纵向预设联动真实侧栏布局；深色强调色提亮；窄适配改容器查询；演示按钮分段选中态与主按钮、文案按布局区分；embed 占位改通用步骤；补 error 态演示入口。复审（REVISE）再修：演示容器自带底色防站点暗黑串台、steps 通用默认值使生成代码可直接运行、error 标签豁免隐藏且文案按位置区分、纵向连接线偏心修正、容器阈值降至 400px 桌面全显步名；复测 18/18。

未验证：真实触屏手感、多实例同页截图。
