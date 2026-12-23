# Crop Gate · original

摄影取景器的活动遮幅。宿主提供图像与可选比例，控件负责预览中心裁剪范围并返回选择的比例 ID。视窗基准 4:3，图像以 cover 呈现，遮幅预览针对该视窗；不执行实际图像导出或破坏性裁剪。两种布局为主海报预览和窄侧栏封面选择。独立构思，未使用外部设计案例或素材。并发查重发现 Muse 刚发布 Bow Seam（前后对比），所以放弃本批较早的 Exposure Split，改为不比较两张图片的宽高比选择。

## 最小调用

```tsx
import {CropGate} from "./CropGate"
<CropGate src={imageUrl} ratios={[{id:"square",label:"1:1",ratio:1},{id:"portrait",label:"4:5",ratio:.8}]} onChange={setRatioId}/>
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-crop-gate data-props='{"src":"photo.jpg","ratios":[{"id":"square","label":"1:1","ratio":1},{"id":"portrait","label":"4:5","ratio":0.8}]}'></md-crop-gate>
```

支持 value 受控或 defaultValue 非受控，disabled，返回 crop-change 的 event.detail.value。宿主通过 --md-surface、--md-fg、--md-accent、--md-border、--md-radius 换肤。图像使用 alt。静态减少动态效果关闭比例宽高动画。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 两套原创 SVG 场景与三种宽高比；点击、键盘、触屏及回调，实测遮幅宽高确实改变。并发查重后重做。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=crop-gate CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。
