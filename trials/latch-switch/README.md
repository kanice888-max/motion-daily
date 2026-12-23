# Latch Switch · original

老式机械接点的扁平拨片，移动到两侧凹槽而不是圆形滑块；区别于 Crest 的连续值和 Gear Dial 的旋钮。

模拟小型金属拨片的支点和落槽，开关状态由拨片真实位置决定。

## 最小调用

```tsx
import {LatchSwitch} from './LatchSwitch'
<LatchSwitch {...{"label": "加入作品收藏", "onLabel": "已收藏", "offLabel": "未收藏", "defaultValue": true}} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-latch-switch data-props='{&quot;label&quot;:&quot;Ambient lighting&quot;,&quot;onLabel&quot;:&quot;On&quot;,&quot;offLabel&quot;:&quot;Off&quot;}'></md-latch-switch>
```

宿主负责布局和真实数据；组件只负责显示和适用的交互。两种结构：设备控制面板 / 文章收藏设置。Props 见导出的 LatchSwitchProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。 React onChange 接收真实新值；HTML 监听 latch-change，event.detail.value 为对应新值。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 点击、空格和触控切换真实 checked 值，第二套中文状态；独立宿主验证回调。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=latch-switch CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。

## 视觉改版 · 2026-12-23

基准 44052b0；旧版胶囊杆沿轨道平移，支点不能成立。改版用 SVG 完整构造双固定槽、拉丝金属壳、独立轴销与拨臂，旋转中心固定，状态灯与公开状态同步。独立审稿员在 1440/390px React/HTML 中核对 OFF/ON、落槽、轴心和窄屏，结论 **PASS**。8 组回归及多实例、快速反向、受控回调、禁用状态通过。
