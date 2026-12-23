# Prism Glass · original

透明色片与棱镜折光，9 层光片用混合模式形成交叠折线；区别于 Tideprint 的路径等高线。没有外部纹理。

半透明彩色光片像通过旋转棱镜，改变角度和间距时叠色形成新的折射带。

## 最小调用

```tsx
import {PrismGlass} from './PrismGlass'
<PrismGlass {...{"angle": -24, "spread": 80, "palette": "sunrise"}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-prism-glass data-props='{&quot;angle&quot;:35,&quot;spread&quot;:55,&quot;palette&quot;:&quot;violet&quot;}'></md-prism-glass>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：品牌 Hero 背景 / 小尺寸封面。Props 见导出的 PrismGlassProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 旋转到角度极值时实际 CSS 变换参数变化，切换第二套暖色配置；两种尺寸保留完整视觉。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=prism-glass CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。

配色调参采用直接三色方块，显示真实配色，不借用 Tideprint 的波纹缩略图。

独立视觉审核：**PASS**（基准 0476192，候选 playground.mjs SHA-256 a6e1428aafa6d0f1）。审稿员在 1440/390px 的 React 和 HTML 实测三组纯色块及紫光→日出，选态清楚，叠光与选色同步；4 组无浏览器错误。制作人另完成 8 组技术回归，Tideprint 原配色缩略图保持不变。

## 逐元素复审 · 2026-12-23

用户指出固定 141° 白色线条与光片关系不明。移除该线而保留连续渐暗层。独立审稿员按升级后的 [视觉审稿规范](../../VISUAL_REVIEW.md) 完整复审，桌面/移动 React/HTML 四组分别验证 35°、0°、−45°、90°、间距0/100、暖冷配色和复位；无页面错误，结论 **PASS**。临时去掉渐暗层后中心聚光变弱，去掉随光片旋转的边缘细高光后片界不清，二者有明确视觉贡献，保留。此效果为参数化叠色背景，不宣称真实的光线追踪。技术回归 8 组通过。
