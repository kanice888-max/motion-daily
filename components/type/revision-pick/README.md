# 修订择句 · Revision Pick

文字与排版 / 基础款 (`core`)。用于校对、文案审核、翻译候选或编辑建议：将两份可替换的短句并排在同一个选择区域，真实词级变更由下划线区分。选中某句后，校样边缘的细墨轨沿真实行高移向该行，复选标记立刻落在对应版本。不是完整的文档编辑器，不含业务审批、AI 生成或自动保存。宿主负责保存和后续处理。

## React + TypeScript

```tsx
import {useState} from "react"
import {RevisionPick,type RevisionValue} from "./RevisionPick"

export function TranslationReview() {
  const [chosen,setChosen]=useState<RevisionValue>("original")
  return <RevisionPick
    original="仅供会员"
    revision="所有订阅者均可使用"
    value={chosen}
    onChange={setChosen}
  />
}
```

非受控方式用 `defaultValue`。受控方式的 `onChange` 仅报告用户选择意图，由宿主决定是否更新 `value`；未接受可再次点击，重复当前值不发事件。不处理保存或发送数据。

## HTML

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-revision-pick data-props='{"original":"仅供会员","revision":"所有订阅者均可使用","defaultValue":"original"}'></md-revision-pick>
```

监听 `revision-pick-change`，`event.detail.value` 为 `original` 或 `revision`。使用 `element.setProps({original,revision,value})` 更新受控内容和值；第二参数 `true` 可重新挂载并采用新默认值。鼠标和触屏点整行；Tab 聚焦当前项，方向键/空格沿用原生 radio 行为。组件没有自动变化、全局快捷键或外部网络资源。

| 参数 | 默认 / 作用 |
| --- | --- |
| original, revision | 两个必填字符串，无效或空字符串显示空文本标识 |
| value | 未传则非受控；`original` / `revision` |
| defaultValue | revision |
| onChange | 选择请求，不负责保存 |
| disabled | false；禁用原生 radio |
| label | 选择修订版本 |
| originalLabel / revisionLabel | 原稿 / 修订，可本地化 |
| emptyLabel | 空文本 |
| limitedLabel | 长文本仅对照，不标记差异 |
| className / style | 可选宿主局部样式 |

使用 Unicode 词分段（支持时用 Intl.Segmenter）与 LCS 匹配，多处不相邻修订分别标示，保留中间不变文本。并非文档级合并或字符级编辑引擎；当去除共同首尾后比较网格超过 1,000,000 格时，保留两份完整文本与选择能力，明确提示不做差异标注，避免卡顿及误标。文本按真实内容显示，无 HTML 注入。长词和多行折行。

| CSS 变量 | 默认 |
| --- | --- |
| --rp-paper / --rp-active | #f9f7f0 / #e4edda |
| --rp-ink / --rp-muted | #282e29 / #5e685e |
| --rp-line / --rp-ring | #d7d3c7 / #81887e |
| --rp-accent / --rp-change | #275b3a / #77501a |
| --rp-radius | 12px |

可在宿主祖先或组件 style 中设置，使用内别名避免覆盖继承。建议宿主保证文字/背景对比度；控件不改变宿主页面宽度、字体或字号设置。最窄布局把行内标签移至短句上方，不裁切正文，选中轨按当前行实际高度移动。减少动态模式不播放过渡。卸载自动断开 ResizeObserver。

源码 RevisionPick.tsx、revision-pick.css；示例 demo.tsx；HTML 嵌入由 embed.tsx 与仓库共用 React 包装器构建，React / React DOM 19.3.1，无其他运行时依赖。Node 24 下运行 `npm ci && npm run build`，产物 dist/revision-pick/，可用 `npm run preview` 查看。

## Design Review · 2026-12-27 · V3

**选题与去重。** 基于真实短句校对、文案比选而不是另做模拟文档界面。从最新 main a94cf6e 核对 37 正式、27 试作及可见新分支；段落编织与曲流排字修改版式，错版套印表达叠印，页边批注显示注释，都不是词级差异及版本选择。暂无相同核心机制；不可见的 Muse 在做草稿无从核验。独立实现，未调用 Motion Radar。本作为基础款，追求真实用途和有信息作用的动效，不宣称首创 diffs 或 radio。

**设计自审。** 直接点可比较的两句，不让用户先选无语义的 A/B 按钮再阅读结果；保留原生 radio 的选择与焦点。下划线只强调发生变化的词，细轨使被选中的版本在两行间清楚迁移，检查点避免只用颜色。对照初版与 V2：初版用最长共同前后缀，真实两处不相邻修改会把不变词同时标色，改为真实多段词级匹配；公开换肤变量的默认需用内部别名才能继承，已修复；受控未获宿主确认时再次点击应能重新请求，已修复。V3 为超预算长文明确反馈并轻微区分禁用，通常短句不额外增加文字。移除下划线会使人必须逐字读两句才能找变化，保留；不加入滑杆、演示工具或多余装饰。

**本体独立可用。** 通过受控审核表单与非受控编辑侧栏两种真实结构，宿主只用公开数据、事件、默认值、CSS 变量；不需要站点模板。两种接入分别测试中英文、空值、换词、非相邻修订、禁用、重新挂载、多实例以及不同布局。原稿和修订语义及选中状态由原生 radio 提供。

**视觉完整精致。** 浅纸色、墨绿选中轨、校样更改标识组成稳定层级，细动效用于与原位置相连的选中反馈。正文视觉优先，标签小而清楚、窄屏自然折行、选项移动时布局不颠簸。深色独立宿主通过真实继承换肤，非目标实例不受影响。

### 验收结果

实测环境：Dot 云电脑 Linux、Chromium headless，桌面 1440×900、手机模拟 390×900；独立宿主另测 240px；浅暗主题、两种实际结构、React 与未预装 React 的 HTML。鼠标、键盘、浏览器触屏模拟（非真机）。使用两种真实宿主、实际代码复制按钮并在独立空白页面重新运行，HTML 复制测试只替换未上架的资源来源为本地构建。通过 12 组列表/详情/HTML 环境、6 组独立宿主，正文无横向溢出。快速反向、移动到外部松手无误提交，受控拒绝连续两次均发请求且当前值未变，外部状态不发虚假事件，空文本/相同文字/Unicode/尖括号换行、长文超限与恢复通过。减动过渡为 0s，移除一实例另一实例稳定，换肤变量实测暗底 RGB(33,43,46)、圆角 0 与默认 12 分别独立。实际跑 `npm run build`、`tests/revision-pick.py` 及 `tests/collections-smoke.py`（1440/1024/390/320 四组均通过）。无真机、读屏器或跨浏览器验证，不将浏览器模拟写作真机验证。

**四题：全通过。** ① 文案及默认值换过，README 与默认演示不同；② 实际校对表单与图文审稿侧栏独立两结构；③ 仅公开参数和 CSS 变量，不覆盖私有类、无演示面板；④ 基础款选题、查重及独立实现如上。

| 技术维度 | 原始分（表格顺序） | 组得分 |
| --- | --- | --- |
| 合理的交互 | 10/10/10/10/10/10 | 30 |
| 动效流畅性与连续性 | 10/10/10/10/10 | 25 |
| 内容可读性与布局适配 | 10/10/10/10 | 20 |
| 可用性与无障碍 | 10/10/10 | 15 |
| 工程质量与复用性 | 10/10 | 10 |

技术原分 100；创新 2/5（真实词级变更差异与原位版本选择在编辑审核中减少逐字搜索，选中轨明确选择，但依然属于成熟 radio 模式）。综合 **97/100**。高分项仅表示本次适用技术项的实测结果，不代表新颖或审美满分。

**独立视觉复审 V3：PASS。** 本体与视觉完整均 PASS。独审先实际操作，初审退回三项：不相邻文本修改误标、宿主继承换肤失效、受控拒绝后重试被吞掉。最终分别复测 red/old 与 blue/new 精确高亮、真实暗色继承、两次拒绝后仍有两次请求且选中状态不变。独立 8 组页面、4 组两种布局/格式换肤，长词、动态内容和解挂通过；轨最终与行的对齐偏差 ≤0.46px，减动 0s；复制 React/HTML 重新运行通过。反事实关闭差异高亮后需要逐句搜索，故保留高亮；基础款创新 2/5，不虚构新手势。审核员只读未改代码、未提交及发布。

待发布版本 SHA256：
- RevisionPick.tsx `912d2be40fc2aa14322aa6aa9b164af59823f8c482e5ecfb5e01002a0cf7f4e3`
- revision-pick.css `72e89c5247b4897740da7d10b1c80af5aee5af713eae2dd67be1ade8a07be96c`
- demo.tsx `e38437609effc868a07514182c1af11c3f709e4d9d9aa31b5d056b374783bbf5`
- embed.tsx `2e835cd774a72ac36874c7c7b574081691a684899240bb0c8f322294d7ceb204`
