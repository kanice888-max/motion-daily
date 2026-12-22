# Crest Slider · 波峰滑杆

用 101 根刻度控制 0–100 的整数值。抓住波峰拖动，或用方向键微调。Home / End 到达两端。主刻度和数值立即响应输入，旁边的刻度按拖动速度倾斜，松手后逐渐归位。系统启用减少动态效果时，省略惯性。

[React 预览](https://kanice888-max.github.io/motion-daily/crest/) · [独立 HTML 页面](https://kanice888-max.github.io/motion-daily/crest/demo.html)

## React + TypeScript

将同目录的 `Crest.tsx` 和 `crest.css` 复制到项目。需要 React、React DOM 和支持 CSS 导入的 TSX 构建工具。示例使用 React 19。

```tsx
import { Crest } from "./Crest"

export function Editor() {
  return <Crest label="Intensity" defaultValue={64} onChange={value => console.log(value)} />
}
```

## 普通网页

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/crest/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/crest/embed.js"></script>
<md-crest label="Intensity" value="64"></md-crest>
<script>
  document.querySelector("md-crest").addEventListener("crest-change", e => console.log(e.detail))
</script>
```

可将 [embed.js](https://kanice888-max.github.io/motion-daily/crest/embed.js)、[embed.css](https://kanice888-max.github.io/motion-daily/crest/embed.css) 和 [demo.html](https://kanice888-max.github.io/motion-daily/crest/demo.html) 存入同一目录，直接打开演示页。JS 已包含 React 运行时，整个页面引入一次即可。用普通块级容器控制最大宽度。

| React | HTML | 作用 |
| --- | --- | --- |
| label | label | 标题及辅助技术读取的名称，默认 Intensity |
| defaultValue | value | 初始整数值，默认 64，限制在 0–100 |
| onChange | crest-change | 用户操作后通知当前数字，HTML 端读取 event.detail |

## 设计笔记

2026-12-22 · [Joris van Raaij 的 Orchestrated 制作记录](https://tympanus.net/codrops/2026/12/15/orchestrated/)（2026-12-15）介绍了创作过程中实时调参的需求。Crest 将快速扫过和精细定位放在同一条刻度上，用独立的时间常数跟踪指针，计算尾迹。原生滑杆负责键盘与触控，拖动方向改变时数值无需等待动画结束。

## Design Review · 最新规范复审（2026-12-22）

- **设计取舍**：保留蓝色刻度场、橙色触点和大号实时读数；原生滑杆语义与弹性刻度是主体。
- **实际差距**：对比 1440 / 390 默认画面，未发现无用的次级标签或额外外框；Intensity 为真实可见名称，刻度为操作参考。
- **修改与复测**：无需更换配色或造型。实际测试 Home / End、方向键及鼠标/触屏拖动，保留默认值、极值和减少动态效果。
- **验收范围**：React 与普通 HTML 1440、390、320px；独立宿主容器 560、390、320、260px，未实测原生 Safari / Firefox。复测见 [`tests/design-rest.py`](../../../tests/design-rest.py)。
