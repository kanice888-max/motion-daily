# Trace Receipt · 2026-12-22 Dot 创意探索
用分段执行轨迹表达任务失败与恢复：错误停在具体阶段，重试只续跑未完成部分，已完成阶段保持不动。

## 操作
点击 Run 开始模拟，遇到暂停后点 Retry；Reset 恢复初始状态。

## 灵感与来源
- [https://developer.apple.com/design/human-interface-guidelines/feedback](https://developer.apple.com/design/human-interface-guidelines/feedback)：参考直接操作和信息反馈原则，未复用参考作品的代码、图像或品牌元素。
- [Apple Design Principles](https://developer.apple.com/design/human-interface-guidelines/design-principles)：设计以可预览、可撤回的真实操作为核心。

## React / HTML
```tsx
import { TraceReceipt } from "./TraceReceipt"
<TraceReceipt />
```
普通 HTML：加载本作品的 embed.css、embed.js，再放入 `<md-dot-trace-receipt></md-dot-trace-receipt>`。独立演示使用相对路径加载；共享站点生成 React 展示页与 HTML 演示。

本组件来自 2026-12-22 十类创意探索，现已由用户特批补收录正式实例，原试验链接仍有效。

## Design Review
初版失败点在进度达到 100 后才回退至 64，改为准确停在 64% 并从该点开始重试；已完成标志不重置，暂停可继续。明确标注模拟且不会真的上传。

测试脚本：[`tests/dot-ten-smoke.py`](../../../tests/dot-ten-smoke.py)。实际检查 React 与 HTML 两种入口、1440px 桌面、390px 移动、直接操作、完成状态与恢复/替代输入。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**　将任务管线表现为一张真实状态清单；唯一主动作是运行、暂停、重试。
- **实际差距**　原版多处状态提示重复，卡片空白和 OK 文案与完成图标重复；Run again 实际只重置。
- **修改与复测**　纸质小票式清单保留步骤、真实进度百分比及必要状态说明，明确 Simulation，不上传真实文件；Run again 直接重新运行。
- **验收范围**　查看旧版与新版组件截图，实际运行 React / 普通 HTML，1440、390、320px；鼠标、触屏、键盘及移动端减少动态效果。独立宿主页 560、390、320、260px 检查容器适配与同页多组件样式冲突。未实测原生 Safari / Firefox。复测脚本：[`tests/design-rest.py`](../../../tests/design-rest.py)。
