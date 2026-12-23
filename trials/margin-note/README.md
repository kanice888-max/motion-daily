# Margin Note · original

来源是书页边缘编辑批注；正文与注释位于两个不同色面的相邻空间，区别于 Tuck Card 的归档和 Peel Ticket 的遮盖揭示。

卡片正文不消失，边栏像编辑批注一样展开，窄容器则自然下折。

## 最小调用

```tsx
import {MarginNote} from './MarginNote'
<MarginNote {...{"title": "付款方式更新", "text": "新银行卡将用于下次自动扣款。", "note": "当前订单仍保留原支付方式，请在账单页核对。", "noteLabel": "查看条款", "defaultOpen": true}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-margin-note data-props='{&quot;title&quot;:&quot;The quiet hours&quot;,&quot;text&quot;:&quot;A small collection of places to be alone.&quot;,&quot;note&quot;:&quot;Visit just after opening. Bring a book and leave your phone at home.&quot;,&quot;noteLabel&quot;:&quot;Editor&#x27;s note&quot;}'></md-margin-note>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：长文编辑引述 / 账单提示卡。Props 见导出的 MarginNoteProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。 React onChange 接收真实新值；HTML 监听 margin-change，event.detail.value 为对应新值。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 展开、收起、反向重开；宽版旁注与窄版下折都通过，避免稀有字符缺字，换为独立 SVG 图标。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=margin-note CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。

## 正式入库完整验收 · 2026-12-24

用户批准将 2026-12-23 既有试作补收录，日期和旧入口保留。基准 `c708d17`（试作外观与 `5b14c53` 相同）。原桌面关闭时隐藏批注在 0fr 列内按单字换行，导致卡片高度1353px；修复为注纸最终宽度稳定、独立可折叠纵向轨道；关闭不占多余高度。保留米色主卡、赭红批注、编辑星标、箭头与手机下折；批注无数据时自动隐藏且入口禁用。卡片标题/正文/注释均为实际公开内容槽，属于该附注卡功能，不混入固定业务外壳。

- `npm run build`，`python tests/two-promote-review.py` 与 `python tests/two-promote-edges.py`：React/HTML 详情、宽正文与236px深色侧栏两种真实宿主，1440/390px，普通和减少动态效果、鼠标/键盘/模拟触控。8/8 本件主场景；额外超长内容、120px、空 note、受控外部更新、禁用、反向/复位、双实例/卸载与真实回调通过。
- 实际关闭/开/闭：1440px 175.89→175.89→175.89px（旧关闭1353px），390px 162.69→277.69→162.69px；窄独立宿主185.19→300.19→185.19。Chromium 两宽连续操作皆84帧，P95 16.7–16.8ms，max16.8ms。
- 独立视觉复审：本体分离 PASS、视觉完成度 PASS。真实 Gallery 默认、开/闭动作和两格式核对，与原版米色、赭红形态、横向扩展和手机下折一致；暗色宿主暖金边注清楚，正文无遮挡。无发布阻断。
- 四道否决题：①真实标题、正文、附注、开关与回调；②分别在真实不同结构的 React/HTML 宿主运行；③无需改源码、隐藏内部节点或覆盖私有样式；④original，独立原创编辑批注能力，两库查重。全部通过。

| 维度 | 原始分（总规范顺序） | 实得 |
|---|---|---:|
| 交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效 | 10 / 10 / 10 / 10 / 10 | 25 |
| 布局 | 10 / 10 / 10 / 10 | 20 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |
| **总分** | 20 项各除以二 | **100/100** |

这是实测技术分，不代表审美满分或所有硬件无瑕疵；未实测 Safari/Firefox、真实手机与读屏应用。
