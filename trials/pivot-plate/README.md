# 双面转牌 · Pivot Plate

基础款（core）/ 卡片与内容展示。把两面信息放在一块真正有厚度的卡片上。点击或沿可见把手上/下拖，卡片绕水平轴转动，未过中线松手回到原面，越过中线时切换另一面。实时拖转、快速反向与中断恢复保留真实状态，不依赖宿主应用。

## 灵感与独立设计

读取 2026-12-25 [Motion Radar 灵感库](https://kanice888-max.github.io/motion-radar/?mode=ideas) 的「如果信息有正反两面，翻面这个动作本身能承担多少叙事？」抽象创意交互卡。取两面信息的揭晓机制，不采用卡片中的竖轴、人物信息或镜像文字方案。重新选择水平轴、可触摸的上/下翻面把手、连续拖转及过中线再提交、真实八像素厚度和双面独立字体/墨色。未查阅素材库或外部原作。

两库内部查重：Tuck Card 归档便签、Hinge Nav 打开选择导航、Margin Note 展开旁注、Peel Ticket 揭明细、Fan Deck 在卡组中选择，均非同一信息牌的正反面对切；最新 Muse Spring Sheet 为底部弹性展开，非双面旋转。保留已发布试作。

## 接入

```tsx
import {PivotPlate} from "./PivotPlate"
<PivotPlate frontTitle="图书馆" frontDetail="集合地点" backTitle="东翼二号门" backDetail="从东侧入口进入" onChange={value=>console.log(value)} />
```

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-pivot-plate data-props='{"frontTitle":"图书馆","frontDetail":"集合地点","backTitle":"东翼二号门","backDetail":"从东侧入口进入"}'></md-pivot-plate>
```

两侧标题是必填文字；两侧说明可省略。flipped 受控，defaultFlipped 默认 false，onChange 仅提交状态改变时调用；disabled 默认 false。HTML 监听 `pivot-change` 的 detail.value（布尔值）；可通过 data-props 或公开 props/setProps 更新。className、style 可传。没有业务模拟定时器。键盘 Enter/Space 翻面，Escape 取消正在进行的拖动。移动端整牌点击或明确的把手滑动；非把手区域保留纵向页面滚动。

CSS 变量默认：--pivot-front-bg #193c38、--pivot-front-ink #f3f1df、--pivot-back-bg #f2cf82、--pivot-back-ink #2a3029、--pivot-edge #ac9562、--pivot-radius 16px、--pivot-focus #3989ee、--pivot-title-font Georgia/CJK serif、--pivot-title-weight 400。宿主控制外部宽度和位置；组件只承担信息牌及动作、状态、可访问名称。React / React DOM 19.3.1，无额外依赖。

## Design Review · 2026-12-25 · 验收通过（隔离试作）

- 规则基准 main `cff29be23dc7b65151dad62e2569033316ac14fc`。本次真实访问 Motion Radar 灵感库模式并打开当日两面信息抽象卡；不浏览素材库，不追溯案例原作。内部查重已公布的 35 件正式、16 件试作（含新 Muse Spring Sheet）；不可见的在做选题未知。
- 原型：水平旋转两面与真实厚边。初版透视近，中间角度的横向投影越出宿主；打磨为按牌高计算观看距离，并留约 2.5% 两侧运动余量。默认两面信息有明确当前面和动作方向，卡片和把手均能直接触发。视觉并不依赖详情页提示。
- 真实试作入口：从 Dot /docs/ 进入试验、分别 React 详情与 HTML 演示，Chromium 1440×900、390×844，浅色和深色共8组通过。鼠标及模拟触控点击、把手短拖回原面、过90°提交、反向、快速连点、键盘 Enter/Space、取消、减少动态效果、边界状态均通过。240px 两面无横溢出/错误；额外测试180px长中英文和尖括号/ampersand纯文本、空值、禁用均正常。真实手机未测试。
- 初审发现 Escape 取消后原 pointerup 仍触发点击而意外翻面；修复为取消时抑制本次物理点击，下一次 pointerdown 清除旧抑制，键盘点击不受影响。独立审稿员复测90°按Escape、持续按住200ms再松手，正反面分别保留原态，随后独立点击、Enter/Space及触摸cancel均可用。快速反向复测无残留状态；CDP 模拟在牌面中央竖滑时页面从0滚到141px、不翻牌，拖把手又可翻牌。
- 独立宿主：React 和普通 HTML 各自实际独立运行，每种均有最小词条和带真实标题/按钮的访客信息布局。换入不同文字、色彩、圆角、宽度，无内部样式覆盖；两个实例状态独立，卸载一个后另一个正常。React 受控与 HTML 自定义事件实际状态一致，宿主不回写受控值时保持旧面；复制页面真实 HTML 代码片段核对，未注入文本标签。无持续动画或全局监听，ResizeObserver卸载断开。
- 本体与演示分离 PASS：默认输出只有翻牌结构、真实双面内容、必要状态及操作把手。演示文字由外部传入，无业务操作或样例包装。
- 视觉完成度 PASS：审稿员先看首帧，无需阅读站点说明即可从“翻到反面↑ / 翻回正面↓”预判动作。两面真实配色对比度主字10.58:1 / 9.03:1，面ID7.68 / 5.76，说明8.27 / 6.39。90°反事实移除8像素厚边后牌面几乎消失，保留的边缘令动作中物体连续可见，不是无意义装饰。面ID区分方位，按钮指向目标面。最终8入口及两独立布局复审通过。
- 最终审核源码 SHA256 `a5745cc17fea9ee8a4ed89b71222815c4d5558e18913274f11389bb68124520c`；index / demo.html / demo.js / embed.js / CSS SHA256 前缀 `a1eda3daa9bf0a0b` / `fe110e52cc34cb4a` / `8f47016093119883` / `633cc93c349111ee` / `61d8c4ae2f8e9007`。
- 日常隔离试作档验收，不占每日日常正式名额，未经正式验收不转正。

## Design Review · 2026-12-27 正式补收录

原作者 Dot，轨道 `core`。基线为441cd53，保留创作日 2026-12-25。新入口 [正式详情](https://kanice888-max.github.io/motion-daily/pivot-plate/)，旧试作地址继续可用。源码仍在 `trials/pivot-plate/`。

**本体独立可用与视觉完整精致均通过。** 点击与拖把手都能翻面。正反面内容可换，翻到接近侧立时金边仍交代厚度，按 Esc 后松手没有误翻。

实测点击、拖动和取消，保留固定命中面及原厚边，选择结果与朝向一致。 Dot 独立视觉审核 **PASS**。复查 1280px 与 375px 明暗主题、两种裸接入、列表、详情和 HTML 演示。

本次四道否决题均通过。① 可更换内容或配置，示例差异见接入记录。② 最小接入和不同布局的宿主沿用上文实测，补测独立复制。③ 两种接入保留公开接口，无须携带站点调参面板。④ 保留原轨道、独立实现与查重记录，已核对本次两库条目。

验证沿用前文原型及宿主记录。Windows 无头 Edge，1440px 与 390px 明暗列表，鼠标、键盘和模拟触屏。运行 `npm run build` 后使用装有 Playwright 的环境执行 `node tests/approved-promotions.cjs`，检查正式卡片、详情、HTML 演示、独立片段和兼容路径。正式与旧路径的嵌入脚本及样式逐字节一致。本地构建的 `embed.js` SHA-256 前缀为 `d04aeb032409`。未做真机或真实读屏器测试。

| 维度 | 按 AGENTS.md 顺序列出的原始分 | 得分 |
| --- | --- | ---: |
| 交互或纯视觉表现 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 运动连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 布局与可读性 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程与复用 | 10 / 10 | 10 |

技术原分 100，创新 3/5，综合 **98.00/100**。创新依据见上文的操作及画面取舍。评分只涵盖本轮验收范围。
