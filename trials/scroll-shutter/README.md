# Scroll Shutter · original

相机叶片的节奏与浏览器真实滚动相连；无章节跳转功能，区别于 Section Reader。

真实滚动比例推动十二片蓝色快门逐格落下，快门和内容滚动实时对应。

## 最小调用

```tsx
import {ScrollShutter} from './ScrollShutter'
<ScrollShutter {...{"label": "使用指南", "sections": [{"title": "连接设备", "body": "接通电源并打开设备设置。请确认可用网络。"}, {"title": "选择工作区", "body": "从列表选择一个已有工作区或新建空白工作区。"}, {"title": "完成配置", "body": "确认各项参数后，返回主界面检查连接状态。"}, {"title": "故障排查", "body": "如连接失败，请重新选择网络并重试。"}], "height": 210}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-scroll-shutter data-props='{&quot;label&quot;:&quot;Field notes&quot;,&quot;sections&quot;:[{&quot;title&quot;:&quot;01 / Approaching the shore&quot;,&quot;body&quot;:&quot;The coastline changes shape with the outgoing tide. A narrow channel appears beside the rocks.&quot;},{&quot;title&quot;:&quot;02 / The first light&quot;,&quot;body&quot;:&quot;At first light, the salt flats reflect the sky. Small ripples become visible where the wind crosses the pools.&quot;},{&quot;title&quot;:&quot;03 / Departure&quot;,&quot;body&quot;:&quot;The path is clear again. We leave the surface undisturbed.&quot;}],&quot;height&quot;:280}'></md-scroll-shutter>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：现场记录阅读 / 紧凑帮助面板。Props 见导出的 ScrollShutterProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 键盘 End/Home 实际滚动到 100/0，换较短中文指南；修复 0% 完全空白，保留快门背景刻度。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=scroll-shutter CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。
