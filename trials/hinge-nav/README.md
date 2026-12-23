# Hinge Nav · core

折页藏在当前导航标题下面，铰链箭头旋转、折面显露，区别于 Rail Atlas 的空间切换。

一条带铰链的导航折页从当前目的地向下打开，选中后合回原处。

## 最小调用

```tsx
import {HingeNav} from './HingeNav'
<HingeNav {...{"label": "帮助文档", "items": [{"id": "intro", "label": "入门指南"}, {"id": "api", "label": "接口与配置说明"}, {"id": "legacy", "label": "旧版本（停用）", "disabled": true}], "defaultValue": "api"}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-hinge-nav data-props='{&quot;label&quot;:&quot;Workspace&quot;,&quot;items&quot;:[{&quot;id&quot;:&quot;desk&quot;,&quot;label&quot;:&quot;Studio&quot;},{&quot;id&quot;:&quot;work&quot;,&quot;label&quot;:&quot;Projects&quot;},{&quot;id&quot;:&quot; archive&quot;,&quot;label&quot;:&quot;Archive&quot;}],&quot;defaultValue&quot;:&quot;desk&quot;,&quot;defaultOpen&quot;:true}'></md-hinge-nav>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：工作区切换 / 文档导航。Props 见导出的 HingeNavProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。 React onChange 接收真实新值；HTML 监听 hinge-change，event.detail.value 为对应新值。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 默认展开，选择目的地收起、Esc 取消、再次展开；两套内容含禁用项；修复选择后焦点返回触发按钮。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=hinge-nav CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。
