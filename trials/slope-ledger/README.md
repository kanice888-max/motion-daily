# Slope Ledger · original

类似书账两侧数值间的对照笔迹；数值归一于共同范围，正负由数据决定，区别于 Balance Rail 的总量守恒编辑。

每个真实指标用连接斜线显示比较方向，原值与新值分居两端，支持正负数。

## 最小调用

```tsx
import {SlopeLedger} from './SlopeLedger'
<SlopeLedger {...{"beforeLabel": "上一季度", "afterLabel": "当前季度", "unit": "万", "items": [{"id": "a", "label": "净收入", "before": -12, "after": 20}, {"id": "b", "label": "运营成本变化", "before": 13, "after": -4}, {"id": "c", "label": "退款差额", "before": 0, "after": 0}]}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-slope-ledger data-props='{&quot;beforeLabel&quot;:&quot;Last month&quot;,&quot;afterLabel&quot;:&quot;This month&quot;,&quot;unit&quot;:&quot;%&quot;,&quot;items&quot;:[{&quot;id&quot;:&quot;read&quot;,&quot;label&quot;:&quot;Read rate&quot;,&quot;before&quot;:42,&quot;after&quot;:63},{&quot;id&quot;:&quot;click&quot;,&quot;label&quot;:&quot;Conversion&quot;,&quot;before&quot;:37,&quot;after&quot;:30},{&quot;id&quot;:&quot;save&quot;,&quot;label&quot;:&quot;Bookmarks&quot;,&quot;before&quot;:18,&quot;after&quot;:45}]}'></md-slope-ledger>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：数据仪表面板 / 财务摘要。Props 见导出的 SlopeLedgerProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 不同三项数据含负数、零值与正负变化；箭头式端点连接修正高度映射，按同一范围绘制，复测两套内容。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=slope-ledger CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。
