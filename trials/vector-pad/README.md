# Vector Pad · original

坐标纸上的力矢量，拖动中从原点显示真实方向与长度；与 Tether Triage 的方向动作和 Gear Dial 的单值旋转不同。

在网格上直接改变两个独立方向的量，细线连接原点与当前坐标；也可单轴微调。

## 最小调用

```tsx
import {VectorPad} from './VectorPad'
<VectorPad {...{"label": "音场平衡", "xLabel": "左右", "yLabel": "前后", "defaultValue": {"x": -60, "y": 25}}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-vector-pad data-props='{&quot;label&quot;:&quot;Light direction&quot;,&quot;xLabel&quot;:&quot;Horizontal&quot;,&quot;yLabel&quot;:&quot;Vertical&quot;,&quot;defaultValue&quot;:{&quot;x&quot;:45,&quot;y&quot;:30}}'></md-vector-pad>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：灯光调节器 / 音场校准。Props 见导出的 VectorPadProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。 React onChange 接收真实新值；HTML 监听 vector-change，event.detail.value 为对应新值。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 拖动与触摸点按得到约 (+50,+50)，原生滑杆 Home 到 -100，Reset 返回 0/0，验证真实回调。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=vector-pad CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。
