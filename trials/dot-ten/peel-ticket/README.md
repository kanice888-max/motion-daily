# Peel Ticket · 2026-12-22 Dot 创意探索
账单的明细藏在票面折页下。拖动折页逐层露出费用来源，折痕随着手势前进，主金额保留不动。

## 操作
按住票面下方折页上下拖动，或按方向键打开与收起。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/motion](https://developer.apple.com/design/human-interface-guidelines/motion)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { PeelTicket } from "./PeelTicket"
<PeelTicket />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-peel-ticket></md-dot-peel-ticket>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
初始部分露出金额导致数字截断，改为完全闭合的票面；交互中受真实遮挡逐层露出，完全打开后所有费用行清晰；增加 Home/End 到完整闭合和完全展开。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　将小票视作一张独立纸张，不再用醒目的容器抢焦点；金额固定，折页是唯一动作主角。
- **实际差距**　原版大面积红色外框及百分比是重复包装，小票示例有可能被理解为真实支付。
- **修改与复测**　采用浅纸色、锯齿票根、纸折线和集中抓手；示例明确为 Sample/Example，移除揭开百分比、装饰符号；完全展开时折唇不挡明细。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
