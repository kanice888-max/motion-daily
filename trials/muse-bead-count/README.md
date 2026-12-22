# Bead Count

算盘式计数器：四排珠子，把珠子拨到左边计数。亮点在手感——拖动时邻珠被肩膀挤开让路，甩出去的珠子带着松手速度撞进珠串，整排跟着抖一下再落定；点一下也能翻过去。打开就知道怎么用，零学习成本。

## 交互

- 拖动珠子过中线（或朝左甩动）即计数，拖回/朝右甩取消；松手速度决定方向，慢拖则以位置判定。
- 点按任意珠子直接翻到另一侧；聚焦后左右方向键拨动，空格/回车翻转。
- 已计数珠子饱和鲜艳，未计数珠子褪色，中缝空档标示分界；右上角总读数、每排右侧小计数同步更新。
- 「清零 / 拨满」整排弹簧归位；`prefers-reduced-motion` 时即时落定无抖动。

## 调研与候选筛选（2026-12-22 新流程实测）

本次先扫三类前沿来源再定选题：

1. **创意社区**：Codrops 2026 年的 GSAP `easeReverse`  playful clip menu——反向动画给自己的缓动性格，可打断的开关类交互关闭时不再迟钝。https://tympanus.net/codrops/2026/04/22/a-playful-clip-menu-with-gsaps-easereverse/
2. **官方设计系统**：Material 3 Expressive（2025-05）的 motion physics——用刚度/阻尼/初速度的弹簧取代时长+缓动，expressive 方案允许过冲回弹，形状变形成为状态表达。https://m3.material.io/m3/pages/motion-overview/
3. **HCI 研究**：UIST 2026《Granular I/O》——颗粒材料可被手塑形、分割、合并，是人人熟悉的物理直觉；以及 CHI 2026《Redirected Pinch》的输入重映射。https://chi-wang.com/wp-content/uploads/2026/08/uist26-115-4.pdf

三个候选方向与筛选：

- **候选 A（Codrops 启发）**：反向缓动性格的弹性菜单/开关。淘汰：菜单本身是普通控件，亮点藏在关闭缓动里，第一眼感知不到，不符合「亮点一眼能感知」。
- **候选 B（M3 Expressive 启发）**：形状变形的分段选择器，选中块在 cookie/clover/burst 形状间弹簧变形。淘汰：滑动选中块的形态在社区已很常见，且与库内 Dot 的 Sweep Select 概念接近。
- **候选 C（Granular I/O + M3 弹簧，选定）**：把「颗粒可拨动、分割、合并」的物理直觉做成算盘计数器——珠子是颗粒的离散版，拨珠计数人人会，碰撞挤开与甩动撞串是动效参与逻辑；与已有作品（滑杆、牵引卡、旋钮、节奏确认、分账条）机制完全不同。弹簧参数按 M3 expressive spatial 的过冲思路调校，只取原理不复制素材与代码。

## API

```tsx
import {BeadCount} from "./BeadCount"

<BeadCount
  title="Bead Count"
  rows={4}
  beadsPerRow={10}
  defaultValue={[3, 5, 2, 6]}
  onChange={c => console.log(c)} // {value, rows}
/>
```

普通 HTML：

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/muse-bead-count/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/muse-bead-count/embed.js"></script>
<md-muse-bead-count></md-muse-bead-count>
<script>
  document.addEventListener("bead-count-change", e => console.log(e.detail))
</script>
```

## 设计复盘

- 初版珠子以等距铺满整轨，已计数/未计数看不出分界，中线虚线被完全遮住——截图 Review 当场发现。改为珠串向两端靠拢、中间留空档，未计数珠子降低饱和度，分界一眼可读。
- 拖动中的邻珠挤开用目标位偏移实现，弹簧追赶产生肩膀感；甩动速度注入弹簧初速度，撞串抖动来自过冲而非预设动画。
- 桌面/移动截图检查初始、拖动中、拨满、清零状态：无溢出、无跳位，移动端珠子 30px 仍可点按。


### 按 design.md 对照更新（2026-12-22）

- **设计取舍**：对照首页 Peel Ticket（对象决定外形）。第一眼是木框算盘与左右珠串分界，保留木框为承载对象的构图，总数 16 为主读数。
- **实际差距**：英文标题+整句提示常驻于主体上方；珠子 34px、读数 44px 层级不够。改版中一度因去掉标题使舞台宽度塌缩、珠子挤成一团，复拍当场发现。
- **修改与复测**：删除可见标题与提示（标题保留为无障碍名称，hint 在 catalog），只留「计数」小标签；读数 44→52px，珠子 34→38px（移动 32px），轨道加高，舞台宽度固定为 min(640px,100%) 修复塌缩。同条件复拍桌面/390/320 与 250px 缩略，算盘框与分界一眼可辨。
- **验收范围**：正式页与 demo.html、1440/390/320、明暗外框、reduced-motion、既有自动化 18/18。未验证：真实触屏设备手感。

### 按 design.md 新版复核（2026-12-22）

- **设计取舍**：希望用户第一眼看到木框算盘与左右珠串分界、大读数 16；暖木与四色珠子是本件自己的色调，横向四轨适合「拨珠计数」的动作。
- **实际差距**：按新版复拍桌面/390/320，轮廓、已计数/未计数分界、行计数与总数层级均可辨，窄容器珠子不挤压、无溢出，未发现需改的差距。
- **修改与复测**：本轮不改代码，仅补记录；同条件复拍确认与上一轮一致。
- **布局自明（design.md 最终版）**：删除「计数」次级标签（标题保留为无障碍名称），算盘形态与大读数本身说明用途。
- **验收范围**：正式页与 demo.html、1440/390/320、核心拨珠、明暗外框、reduced-motion。未验证：真实触屏设备手感。

## 测试结果

本地 Chromium 自动化 18/18 通过：初始值 16、点按翻转与 aria 同步、拖过中线计数、甩动速度计数、键盘左右拨动、快速连点一致性、拨满 40 / 清零 0、HTML 演示 `bead-count-change` 事件、移动触屏无溢出、reduced-motion 即时落定、Muse 专区列出、Dot 首页正常、无控制台错误。
