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

## 正式入库完整验收 · 2026-12-24

用户批准将 2026-12-23 既有试作补收录，原日期和旧入口保持。基准 `c708d17`（试作外观与 `5b14c53` 相同）。保留暖纸/荧绿底、目的地名称、编号和折页外形；增加真正围绕上缘的透视折转，与占位高度联动，不改变稳定态；修复长标题换行、空/失效目标、禁用后重开、同目的地重复回调与 Escape 焦点恢复。导航列表、触发器、折页均是组件能力必需结构，真实目的地/权限由宿主传入。

- `npm run build`，`python tests/two-promote-review.py` 与 `python tests/two-promote-edges.py`：React/HTML 详情和两个真实结构不同的独立宿主（宽页面导航、236px深色帮助侧栏），1440/390px、键盘/模拟触屏、普通及减少动态效果实测，共 8/8 本件主场景，外加两宽极值、40 项滚动、禁用、无效/空数据、原生链接、快速反向、取消/复位与失效、受控更新、真实回调、双实例ID隔离/卸载。实际首页明暗、桌面手机均检查。
- 云端 Chromium 连续操作样本桌面84帧 P95 16.7ms/max16.8，手机模拟78帧 P95 16.7ms/max116.7（单次长帧，原因未确定；不据此宣称跨设备完美）。
- 独立视觉评审：本体与演示分离 PASS、视觉完成度 PASS。40ms 时实际 X 折转约 -43°，截图上缘固定、下缘透视缩进，稳态保留原造型；长中文正常换行，禁用项可辨。原版与新版同条件、正式 Gallery 及两格式实测。没有新增发布阻断。
- 四道否决题：①真实内容、状态、事件可替换；②两结构宿主 React/HTML 均实际运行；③集成只用公开接口/变量，未改或隐藏核心结构；④轨道 core、独立创作且两库目录查重，无重复目的地折页机制。全部通过。

| 维度 | 原始分（总规范原始顺序） | 实得 |
|---|---|---:|
| 交互 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 动效 | 10 / 8 / 10 / 10 / 10 | 24 |
| 布局 | 10 / 10 / 10 / 10 | 20 |
| 无障碍 | 10 / 10 / 10 | 15 |
| 工程 | 10 / 10 | 10 |
| **总分** | 20 项各除以二 | **99/100** |

动效②扣分：模拟手机快速开合期间有一次116.7ms长帧（其他帧 P95 正常），非持续掉帧，谨慎按 8 计。未测试所有真实移动设备、Safari/Firefox 或实际读屏软件。
