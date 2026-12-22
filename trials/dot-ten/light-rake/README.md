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

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
灯位变化必须真正反转压纹的高光与阴影方向，而不是移动一个装饰光圈；保持几何刻纹位置固定。增加方向角度读数、键盘调光及重置，避免误以为是真实物理测量。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## 二次精修（用户选中）
移动虚拟斜射光，每枚纹样按自身与光源的距离和方向计算高光／阴影；切换凸起与凹陷时，明暗关系真实反转。
拖动光源，或用方向键移动；在 Raised / Recessed 间切换对比浮雕和压纹。

二次 Review 实测各纹样的高光/阴影位移和不透明度不同，调为 Recessed 后高光与阴影位移逐枚交换；颜色和网格保持固定，支持重置与触屏操作。

复验脚本：[`tests/dot-polish-smoke.py`](../../../tests/dot-polish-smoke.py)，桌面与触屏、React 和 HTML 两个入口均通过。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　突出实际浮雕的受光差异，而不是材质介绍页；保留光位角度和凸凹切换。
- **实际差距**　原版标题、实时标签、坐标和说明挤占材料面积；重复面板削弱材质。
- **修改与复测**　独立呈现有厚度的刻纹板，控制集中在下方，凸凹变化仍逐纹理反转，保留重置与角度。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
