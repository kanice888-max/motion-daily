# 环绕指标 Orbit Metrics

主体居中、指标胶囊沿椭圆轨道缓慢环绕，远近缩放与透明度分层；悬停或聚焦暂停，点一枚胶囊把它钉为中心读数。落地运动员实时体征卡、冷链仓库状态卡、设备健康总览，替代一排等权指标格——主次由位置和动静传达，不靠加粗字号。

## 灵感与转化

按新规则用 `node scripts/radar.mjs --author muse` 从北京时间分池抽到 3 张抽象卡，取用 2026-12-24-03「如果数据不排成表格而是环绕在人身边，信息的主次该如何被看见？」。只读脚本返回的命题，未进素材库，未追溯原作、演示或源码。转化：把「环绕」落成可复用的指标轨道控件，中心是当前关注读数，轨道上是其余指标；主次靠深度缩放、透明度和暂停钉选表达，与原命题的漂移卡片画面距离较远，保留的是「数据环绕主体、主次靠空间」这一规律。

## 查重

两库（catalog 37 + trials 17）无环绕/轨道类指标控件；与叠层头像（横向展开）、扇形卡组（扇形点选）机制骨架不同。

## 用法

React：

```tsx
<OrbitMetrics
  items={[
    { id: "temp", label: "库温", value: "-18.4°", detail: "目标 -20° ~ -16°" },
    { id: "hum", label: "湿度", value: "71%" },
    { id: "door", label: "开门", value: "6 次" },
  ]}
  speed={7}
  onActiveChange={id => console.log(id)}
/>
```

HTML：

```html
<md-muse-orbit-metrics speed="7" tone="ink"></md-muse-orbit-metrics>
```

事件：`orbit-metrics-change`，`detail.id` 为选中指标。

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `OrbitMetric[]` | 必填 | `{ id, label, value, detail? }` |
| `children` | `ReactNode` | 选中指标读数 | 自定义中心主体 |
| `speed` | `number` | `7` | 轨道速度（度/秒），0 静止 |
| `tone` | `"paper" \| "ink"` | `"paper"` | 配色 |
| `activeId` / `defaultActiveId` | `string` | 第一项 | 受控 / 非受控选中 |
| `onActiveChange` | `(id: string) => void` | — | 选中回调 |
| `label` | `string` | `"环绕指标"` | 无障碍名称 |

## CSS 变量

| 变量 | 默认（paper） | 说明 |
| --- | --- | --- |
| `--md-orbit-bg` | `#f6f1e8` | 背景 |
| `--md-orbit-fg` | `#2b2620` | 文字 |
| `--md-orbit-chip` | `#fffdf8` | 胶囊底 |
| `--md-orbit-line` | `rgba(128,120,108,.45)` | 轨道与边框 |
| `--md-orbit-accent` | `#c8502e` | 选中色 |
| `--md-orbit-radius` | `20px` | 圆角 |

依赖：react / react-dom ≥ 18，无其他运行时依赖。源码：`OrbitMetrics.tsx`、`orbit-metrics.css`、`demo.tsx`、`embed.tsx`。

## Design Review

试作，按新规则免逐项计分；完成三处实测与两项质量自验。

1. **本体独立可用**：默认导出只有轨道、胶囊与中心读数槽，数据全由 `items` 传入，演示场景（运动员/冷链）留在 demo。实测两套业务数据、两种布局（整卡与窄容器）、双实例换肤互不影响。
2. **视觉完整精致**：移走演示外壳后主体、轨道、胶囊层级清楚；深度缩放与透明度让远近可读，选中态用实心强调色区分，不靠颜色单独传达（中心读数同步变化）。

四道否决：内容可替换（运动员体征 ↔ 冷链仓库两套数据成立）；两种真实布局实测（整卡 + 390 窄屏）；零改码接入（公开 Props / data-props）；original 轨道、独立实现、两库查重无同类。

实测：构建通过；自动化检查覆盖点击钉选、键盘聚焦暂停、调参速度/配色即时可见、390 无溢出、reduced-motion 静止、HTML 嵌入事件、无控制台错误。未验证：真实触屏手感。
