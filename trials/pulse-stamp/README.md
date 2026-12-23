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

宿主负责布局和真实数据；新版核心仅输出圆印，label 为可访问名称，业务标题与重复状态由宿主决定。--md-stamp-size 默认112px，可覆盖；宿主前景/背景变量用于深浅色适配。两种结构：部署状态卡 / 窄侧栏同步状态。Props 见导出的 PulseStampProps；默认值见组件参数。通过 --md-surface、--md-fg（文字型）、--md-accent 与 --md-radius 改变主题，具体其他变量见 CSS。HTML 可用 data-props 或 setProps(next) 原位更新。

本作独立创作；只与 Motion Daily 两库已有作品查重，未使用外部设计案例、专属素材或第三方代码。

## Design Review（试作简版）· 2026-12-23

按最新版 AGENTS.md 日常试作档，只记录实际结果，不做正式 100 分制评分。

- Dot 云端 Chromium / Playwright：React 详情页与独立 HTML 演示各在 1440px、390px（模拟触控与减少动态效果）实测；另外构建 React 真实宿主与普通 HTML，均采用主内容 1080px 与 260px 的侧栏模块（360px 视口），分别传入两套配置，保留宿主前后内容，并以 CSS 变量覆盖深色主题。网站明暗模式切换后检查组件可见性和无横向溢出。
- 从进行中切到完成时 24 段实亮，第二套失败内容，检查移动和窄宿主；修复模板直接子节点 display 覆盖导致印章过大。
- 8 组该作品页面/宿主实测通过，无浏览器错误。复测命令：npm run build 后运行 `ONLY=pulse-stamp CHROMIUM_BIN=/tmp/chromium python tests/dec23-ten-review.py`；另存测试截图，未提交中间图。未实测真实手机、Safari / Firefox 及所有异常业务数据；不宣称正式入库完成。

本次为额外隔离试验，不改变正式作品、名额、公共模板和定时任务。


## 正式入库完整验收 · 2026-12-23

用户明确选择本件从既有隔离试作补收录。原日期和旧地址保留；基准 `ae78617`，按最新 `f62832f` 规则执行。先保存真实基准画面，逐项核对实际使用，独立审核的本体与视觉问题修改后同条件复测；不把审美偏好折算为技术分。

**修改：** 剥离横向业务卡和重复状态文本，圆章独立；label用于可访问名称；恢复真正的尺寸变量继承、深浅主题适配。

- 实际 React / HTML 站点与两个不同结构独立宿主：1440桌面与390模拟真触控，第二套中文/英文和窄侧栏主题变量；8组本件测试通过，额外两种屏宽实测正常状态、极值、连续调整、中断/恢复（视觉型按等价动作）、空值/禁用适用情形、卸载/再次挂载、多实例ID与样式隔离。真实独立审稿员分别核对原版、改版默认/动作/末态与裸本体。
- 额外连续操作帧样本 66 帧，P95 16.7ms 左右，最大16.8ms 左右（仅 Dot 云端 Chromium 本次观测，不代表所有硬件）；减少动态效果支持。实际记录见 `tests/six-promote-review.py`、`tests/six-promote-states.py`、`tests/six-promote-frames.py`。
- **复现：** `npm run build` 后 `CHROMIUM_BIN=/tmp/chromium python tests/six-promote-review.py`，再运行 states、frames 脚本。测试生成两种独立宿主，正式/旧别名源码同源。未验证 Safari/Firefox、全部硬件或真实读屏应用；交互等价项以实际 DOM/键鼠/触屏和语义验证计分。

| 维度（总规范原始顺序） | 原始分 | 实得 |
| --- | --- | ---: |
| 视觉等价交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 内容可读性与布局适配 | 10 / 10 / 10 / 8 | 19 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程质量及复用 | 10 / 10 | 10 |
| **总分** | 20 项原始分各除以二相加 | **99/100** |

扣分与边界：48px极小印章中进行中100%文字宽29px、内圈可用27px，边缘接近内圈。建议工作状态尺寸≥64px；布局第④项 8，正常默认/窄栏规格已通过。

四道否决题：①真实内容/参数可替换；②分别实际用两种结构的 React 与 HTML 宿主；③公开参数/样式变量即可，裸本体无需移除业务界面或覆盖私有样式；④原轨道、设计独立性与两库查重已核对。四道通过。用户批准仅此件补收录，不新增其他每日创作名额。

### 本版本独立视觉审核

独立复审：本体和视觉 PASS。去业务外板和重复字，24刻度、状态符号和动作仍成立。第一次小修暗色失败红仅2.38:1，改回退色后48px暗宿主失败5.58:1、成功7.80:1；浅底失败9.76:1以上。真实两种格式复测通过。
