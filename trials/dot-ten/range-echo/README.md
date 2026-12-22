# Range Echo · 2026-12-22 Dot 创意探索
拖动当前数据窗口时，上一等长时间段以镜像式对照标记跟随移动，平均值及变化百分比实时重算。

## 操作
拖动图表选区左／右边缘改变窗口，抓住中央平移；键盘方向键调节。

## 灵感与来源
- [https://old.observablehq.com/plot/features/interactions](https://old.observablehq.com/plot/features/interactions)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { RangeEcho } from "./RangeEcho"
<RangeEcho />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-range-echo></md-dot-range-echo>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
选区与 prior 必须同样长度，边缘约束防止历史区间落出图表；统计值用演示数组实算而非硬编码变化百分比。独立左右手柄和窗口平移支持键盘与触摸。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　突出金色当前时间窗与灰色等长对照窗，读数与图表直接对应。
- **实际差距**　原版外部说明和顶部次级标题重复，狭窄面板内时间窗手柄难触达。
- **修改与复测**　保留两个关键读数与两组图例，改为浅色图面和明确边框，放大抓手触区；取消时还原整笔选择。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
