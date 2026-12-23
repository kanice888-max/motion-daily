# Pulse Stamp · original

印章和表盘刻纹构成实际任务状态，不触发提交也无假定定时器；区别于 Settle Button 的提交按钮和 Trace Receipt 的步骤记录。

进度像印章外圈的刻纹逐段着色，成功或失败时改变中心符号与印面倾斜。

## 最小调用

```tsx
import {PulseStamp} from './PulseStamp'
<PulseStamp {...{"label": "同步照片", "status": "error", "progress": 12}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-pulse-stamp data-props='{&quot;label&quot;:&quot;Publishing&quot;,&quot;status&quot;:&quot;working&quot;,&quot;progress&quot;:63}'></md-pulse-stamp>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：部署状态卡 / 窄侧栏同步状态。Props 见导出的 PulseStampProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 从进行中切到完成时 24 段实亮，第二套失败内容，检查移动和窄宿主；修复模板直接子节点 display 覆盖导致印章过大。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=pulse-stamp CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。
