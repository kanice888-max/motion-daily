# Ink Register · original

印刷两次的套准误差；前景正文保留真实可访问文字，错位层不占阅读树。与 Line Reveal 的逐行出现和 Paragraph Loom 的文字排版交互不同。

双层油墨错版，让标题像套色印刷尚未完全对齐。字仍由真实排版决定，调整错位即可改变印刷感。

## 最小调用

```tsx
import {InkRegister} from './InkRegister'
<InkRegister {...{"text": "印刷与空间\n一张海报的标题", "offset": 5, "align": "center"}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-ink-register data-props='{&quot;text&quot;:&quot;OFF\nREGISTER&quot;,&quot;offset&quot;:12,&quot;align&quot;:&quot;left&quot;}'></md-ink-register>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：品牌标题 / 窄文章标题。Props 见导出的 InkRegisterProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 错位距离 0–24 原位更新；确认上下油墨层尺寸相同，宿主 260px 标题换成中文；修复公共 #demo 子节点 display 导致错版层脱离叠加。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=ink-register CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。

## 视觉改版 · 2026-12-23

基准 44052b0；旧版只有整层平移。改版保留文字和偏移公开参数，加入半色调橘红墨网、微角度套印偏差及同一数据驱动的角落套准十字。中文单独调整字距和行距。独立审稿员在 1440/390px React/HTML 中核对 0/12/24 偏移、复位与可读性，结论 **PASS**。8 组回归及多实例、快速调参、空文本和禁用状态通过。
