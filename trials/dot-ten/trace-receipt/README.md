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
