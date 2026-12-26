# 迎客按钮 Magnet Button

指针靠近时按钮表面朝指针轻迎一步（上限 12px）、文字多走 45%，离开弹性回位。落地页主行动按钮、空状态主按钮，替代静止的 CTA——用趋近感邀请点击，又不让目标跑掉。演示品牌与文案均为虚构。

## 灵感与转化

按新口径用 `node scripts/radar.mjs --author muse` 从北京时间分池抽到 3 张抽象卡，取用 2026-12-26-01「如果按钮先向指针挪一步，点击会更确定，还是更难瞄准？」。只读脚本返回的命题，未进素材库，未追溯原作、演示或源码。转化：把命题的疑问当设计约束——迎的幅度封顶、命中区不动，回答「更确定且不难瞄」；与卡片描述的点阵框画面无关，保留的是「趋近 + 文字多走一点 + 弹性回位」规律。

## 专项查阅（本轮试查）

- INTERACTION.md §1 悬停与按压「悬停反馈保持命中边界稳定」→ 直接决定结构：外层 button 盒子固定不动，只有内层表面与文字位移，点击目标不漂移。
- MOTION.md §2 弹簧与落点 + §1 时长缓动 → 回位用带过冲的 `cubic-bezier(.2,1.55,.36,1)` 500ms，趋近跟踪用 130ms ease-out，快进快出从当前画面接续（§3 连续性）。
- design.md §4 空间与材质「按下时接触处收紧」→ 按压时阴影从悬浮的大而柔收紧为小而实，表面不缩放。
- PREVIEW.md §1 第一帧 → 静止首帧就是完整可点的 CTA，不靠示范动画解释；调参改 strength 时按钮自迎一次让新值可见（PREVIEW §3）。
- COMPONENT.md §1 本体与参数 → 本体只有按钮与迎向行为，场景文案全在 demo；查了 §3 性能，位移只用 transform，未做额外优化。

## 查重

两库（catalog 37 + trials 19）无指针趋近类按钮；与提交反馈按钮（异步状态）、机械拨片开关（拨动切换）、合扣确认（合扣手势）机制骨架不同。

## 用法

React：

```tsx
<MagnetButton strength={6} onClick={goCheckout}>预订首采茶</MagnetButton>
```

HTML：

```html
<md-muse-magnet-button strength="6" tone="ink"></md-muse-magnet-button>
```

事件：`magnet-button-click`。

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `children` | `ReactNode` | 必填 | 按钮文字 |
| `strength` | `number` | `6` | 最大迎向幅度 px，内部封顶 12，0 静止 |
| `tone` | `"paper" \| "ink"` | `"paper"` | 配色（朱红 / 墨色） |
| `disabled` | `boolean` | `false` | 禁用，不迎向 |
| `onClick` | handler | — | 点击回调 |
| `label` | `string` | — | 无障碍名称（文字不完整时用） |

## CSS 变量

| 变量 | 默认（paper） | 说明 |
| --- | --- | --- |
| `--md-magnet-bg` | `#c8502e` | 表面底色 |
| `--md-magnet-fg` | `#fff8f1` | 文字 |
| `--md-magnet-ring` | `rgba(200,80,46,.55)` | 焦点环 |
| `--md-magnet-radius` | `999px` | 圆角 |

依赖：react / react-dom ≥ 18，无其他运行时依赖。源码：`MagnetButton.tsx`、`magnet-button.css`、`demo.tsx`、`embed.tsx`。

## Design Review

试作，免逐项计分；完成三处实测与两项质量自验。

1. **本体独立可用**：默认导出只有固定命中盒 + 迎向表面，文案由 children 传入；实测落地页主行动与空状态两种宿主、双实例不同 tone/strength 互不影响。
2. **视觉完整精致**：首帧即完整 CTA，迎向幅度克制，文字多走一层制造纵深；按压阴影收紧，焦点环可见，禁用态明确。

四道否决：内容可替换（预订茶 ↔ 去逛逛两场景成立）；两种真实布局实测（整卡居中 + 390 窄屏）；零改码接入（公开 Props / 属性）；original 轨道、独立实现、两库查重无同类。

实测：构建通过；自动化检查覆盖指针趋近位移与回位、点击计数、调参 strength 自迎可见、tone 切换、390 无溢出、reduced-motion 不位移、HTML 嵌入事件、无控制台错误。未验证：真实触屏手感（触屏无悬停，退化为普通按钮）。
