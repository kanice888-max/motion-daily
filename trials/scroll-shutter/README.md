# Scroll Shutter · original

相机叶片的节奏与浏览器真实滚动相连；无章节跳转功能，区别于 Section Reader。

真实滚动比例推动十二片蓝色快门逐格落下，快门和内容滚动实时对应。

## 最小调用（新版裸本体）

```tsx
import {ScrollShutter} from "./ScrollShutter"
<ScrollShutter progress={scrollPercent} label="Reading progress" />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-scroll-shutter data-props='{"progress":45,"label":"Reading progress"}'></md-scroll-shutter>
```

宿主监听自身真实滚动，将 0–100 进度传入（HTML `setProps({progress})`）；核心只渲染十二片翻转快门与 progressbar 语义。原 `sections/height` HTML 调用为兼容组合 `ShutterReader`，可在演示中实际滚动文章，不属于核心导出。 `--md-accent`、`--md-surface`、`--md-slot`、`--md-radius`、`--md-shutter-height` 局部控制样式。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 键盘 End/Home 实际滚动到 100/0，换较短中文指南；修复 0% 完全空白，保留快门背景刻度。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=scroll-shutter CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。


## 正式入库完整验收 · 2026-12-23

用户明确选择本件从既有隔离试作补收录。原日期和旧地址保留；基准 `ae78617`，按最新 `f62832f` 规则执行。先保存真实基准画面，逐项核对实际使用，独立审核的本体与视觉问题修改后同条件复测；不把审美偏好折算为技术分。

**修改：** 裸本体仅接收真实进度、12片快门按比例翻转；正文/标题/数字在独立兼容阅读器，重复编号移除；变量真实继承暗色宿主。

- 实际 React / HTML 站点与两个不同结构独立宿主：1440桌面与390模拟真触控，第二套中文/英文和窄侧栏主题变量；8组本件测试通过，额外两种屏宽实测正常状态、极值、连续调整、中断/恢复（视觉型按等价动作）、空值/禁用适用情形、卸载/再次挂载、多实例ID与样式隔离。真实独立审稿员分别核对原版、改版默认/动作/末态与裸本体。
- 额外连续操作帧样本 66 帧，P95 16.7ms 左右，最大16.8ms 左右（仅 Dot 云端 Chromium 本次观测，不代表所有硬件）；减少动态效果支持。实际记录见 `tests/six-promote-review.py`、`tests/six-promote-states.py`、`tests/six-promote-frames.py`。
- **复现：** `npm run build` 后 `CHROMIUM_BIN=/tmp/chromium python tests/six-promote-review.py`，再运行 states、frames 脚本。测试生成两种独立宿主，正式/旧别名源码同源。未验证 Safari/Firefox、全部硬件或真实读屏应用；交互等价项以实际 DOM/键鼠/触屏和语义验证计分。

| 维度（总规范原始顺序） | 原始分 | 实得 |
| --- | --- | ---: |
| 视觉等价交互/宿主触发 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 内容可读性与布局适配 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程质量及复用 | 10 / 10 | 10 |
| **总分** | 20 项原始分各除以二相加 | **100/100** |

扣分与边界：所测范围无可复现扣分；极窄120px仍为7.25px单片，进度49准确。

四道否决题：①真实内容/参数可替换；②分别实际用两种结构的 React 与 HTML 宿主；③公开参数/样式变量即可，裸本体无需移除业务界面或覆盖私有样式；④原轨道、设计独立性与两库查重已核对。四道通过。用户批准仅此件补收录，不新增其他每日创作名额。

### 本版本独立视觉审核

独立复审：本体和视觉 PASS。原重复式文章卡、12平矩形退回；修改后0%开口、40%部分翻转、100%全部落下可见，236px暗侧栏金色主题真实继承且清晰；宿主可配业务内容。
