# Rail Atlas · 2026-12-22 Dot 创意探索
空间导航用可伸缩的连续分区保存邻接关系：沿下方轨道滑动，把焦点移向目标空间，邻区仍以窄条留在原位。

## 操作
点选或拖动底部轨道；方向键切换相邻空间。

## 灵感与来源
- [https://m3.material.io/styles/motion/transitions/applying-transitions](https://m3.material.io/styles/motion/transitions/applying-transitions)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { RailAtlas } from "./RailAtlas"
<RailAtlas />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-rail-atlas></md-dot-rail-atlas>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
窄分区在横向展开过程中保留竖排名称、序号和邻接顺序；轨道指示与选中分区同步，避免让邻区消失。移动端检查窄轨尺寸。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　保留展开的焦点页与邻接书脊；相比整张面板加标题，直接由书脊和活动色块承担导航。
- **实际差距**　原版动作说明、活动区名称与状态标签重复，窄条不足以稳定容纳竖排文字。
- **修改与复测**　取消外层板、重复头尾和说明；书脊以独立色块呈现，轨道保留明确的选中标记与 44px 触区；四个分区保持可独立点击。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
