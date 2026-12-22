# Light Rake · 2026-12-22 Dot 创意探索
以斜射光检查虚拟压纹样本；调光位置让凹凸轮廓、凹陷和高光随之改变，便于辨认低对比几何结构。

## 操作
拖动光源，或用方向键移动；可还原中央光位。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/immersive-experiences](https://developer.apple.com/design/human-interface-guidelines/immersive-experiences)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { LightRake } from "./LightRake"
<LightRake />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-light-rake></md-dot-light-rake>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件属于十类试验批次，非正式每日发行。

## Design Review
灯位变化必须真正反转压纹的高光与阴影方向，而不是移动一个装饰光圈；保持几何刻纹位置固定。增加方向角度读数、键盘调光及重置，避免误以为是真实物理测量。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。
