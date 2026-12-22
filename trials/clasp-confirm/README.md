# Clasp Confirm · Original · 双向棘齿合拢确认按钮

按新规则（**熟悉槽位 × 原创机制 × 干净 API**）创作：为危险操作提供可见后果与足够的取消窗口。

## 原创机制与痛点

- **槽位（日常高频）**：危险 / 不可逆操作确认（删除、清空、发版、群发邮件、退款）。
- **机制（区别于 6 大参考站）**：
  1. **双向钳口合拢**：两侧钳壁向中心钥匙孔夹紧（不是普通从左到右进度条）；
  2. **棘齿阻尼过坎**：接近 `detentAt`（默认 `72%`）时模拟机械阻力减速并卡顿一拍，同时**动态揭示真实后果文案**（如“将把 18 个项目移入回收站”）；
  3. **速度回弹取消**：合拢前松手或 `Esc` 立即按当前位移速度弹簧弹回；
  4. **内联撤销倒计时**：仅宿主确认成功且提供实际可撤销能力后出现撤销条，无需额外弹窗或 Toast。

## 3 个真实上线插槽

1. **后台/SaaS 危险区设置页**（删除项目、重置 API Key）
2. **运营/营销工具发布栏**（向大量用户群发通知、上线生产环境）
3. **电商/财务操作条**（订单全额退款、核销券码）

## React + TypeScript（另一业务数据：发布审批）

组件不会推断业务成功。宿主在提交、成功、失败或取消/重置时传入状态，业务动作仅由回调请求。下面的 requestPublish 是宿主提供的真实业务函数。不可逆操作不传 onUndo。

```tsx
import { useState } from "react"
import { ClaspConfirm, type ClaspStatus } from "./ClaspConfirm"

export function PublishButton({ version, requestPublish }: {
  version: string; requestPublish: () => Promise<void>
}) {
  const [status, setStatus] = useState<ClaspStatus>("idle")
  return <ClaspConfirm
    label={`按住发布 ${version}`}
    thresholdLabel="提交正式发布请求"
    pendingLabel="等待发布结果…"
    errorLabel="发布失败，按住重试"
    doneLabel="发布成功"
    status={status}
    onConfirm={async () => {
      setStatus("pending")
      try { await requestPublish(); setStatus("success") }
      catch { setStatus("error") }
    }}
  />
}
```

另一个真实槽位：工作区归档。传入 label、thresholdLabel、status、onConfirm，以及仅在业务允许撤回时传入 onUndo 与 undoDuration。

- `status`: idle / pending / success / error，由宿主确认。合拢后仅发出一次 onConfirm 并锁定等待状态；未传结果不会自行变成成功。
- `onUndo` 也是请求，宿主处理后设置 idle（或 error）。倒计时到期仅关闭可撤回入口，不伪造业务复位。
- disabled 禁用中途持按、提交/撤销；长文案预留固定尺寸，短按钮也可换行。
- `reviewDuration`（HTML `review-duration`）默认 500ms，确保越过棘齿显示后果后仍留有阅读及松手取消时间；重要或冗长后果可由宿主加长。

## 普通网页嵌入

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-clasp-confirm label="按住归档工作区" threshold-label="18 个项目将移入回收站"
 status="idle" done-label="已归档" undo-duration="4000"></md-clasp-confirm>
<script>
  const button = document.querySelector("md-clasp-confirm")
  button.addEventListener("clasp-confirm", async () => {
    button.setAttribute("status", "pending")
    try { await archiveWorkspace(); button.setAttribute("status", "success") }
    catch { button.setAttribute("status", "error") }
  })
  button.addEventListener("clasp-undo", async () => {
    button.setAttribute("status", "pending")
    try { await restoreWorkspace(); button.setAttribute("status", "idle") }
    catch { button.setAttribute("status", "error") }
  })
</script>
```

archiveWorkspace / restoreWorkspace 由真实宿主实现。HTML 演示的“宿主返回成功/失败”按钮只模拟外部结果，不属于组件内部逻辑。

## CSS 主题变量

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `--md-cc-bg` / `--md-cc-fg` | `#ffffff` / `#18181b` | 按钮底色/文字色 |
| `--md-cc-accent` / `--md-cc-accent-deep` | `#dc2626` / `#991b1b` | 钳口渐变主色 |
| `--md-cc-notch` | `rgba(220,38,38,0.55)` | 棘齿过坎标记色 |
| `--md-cc-done-bg` / `--md-cc-done-fg` | `#18181b` / `#fafafa` | 完成态配色 |
| `--md-cc-radius` | `12px` | 圆角 |

通用宿主变量 `--md-surface`、`--md-fg`、`--md-accent`、`--md-border`、`--md-radius` 可直接继承；局部专用变量可覆盖默认主题。


## Design Review · 2026-12-23 复测

保留旧版 791f917 的十项评分（仅作旧标准对照，不与新标准直接比较）：交互（入口/结果/边界/恢复）｜动效（目的/连续/收尾）｜布局（主次/间距/适配）。

| 验收 | 交互 /40 | 动效 /30 | 布局 /30 | 总分 |
|---|---|---|---|---|
| 修改前 | 8/5/8/10 = 31 | 10/10/10 = 30 | 5/8/5 = 18 | 79 |
| 本轮（旧标准） | 10/10/10/10 = 40 | 10/10/10 = 30 | 10/8/8 = 26 | 96 |

- 实际差距与修改复测：旧版持按直接表现成功，无法反映宿主失败；260px 长标签截断。改后连续持按才发送一次请求，显式宿主状态驱动等待/失败/重试/成功/撤销，解除后再次持按计时重新开始。长文案保留完整可见，使用预留最大标签高度以避免跳位；代价是较短标签时按钮存在少量额外空间（间距、适配各扣 2 分）。
- 轨道校验：原创：双向钳口、棘齿揭示与真实回调承接；两个业务场景分别为归档、发布。- 比较：[Animate UI 原语](https://animate-ui.com/docs/primitives)、[Motion-Primitives 对话框](https://motion-primitives.com/docs/morphing-dialog)、[Magic UI Dock](https://magicui.design/docs/components/dock)、[Cult UI 组件目录](https://www.cult-ui.com/docs/components/dynamic-island)、[React Bits](https://reactbits.dev/)、[Fancy Components](https://www.fancycomponents.dev/components)。比较的是槽位与 API、操作/物理机制，不搬运实现。现有仓库中 Echo Gate 使用节奏验证，Rail Atlas 使用空间分区，Range Echo 使用窗口统计；本轮复查未见这一组合机制的直接同款，不等同于全球唯一性。成熟产品参考：[Vercel 发布与回滚](https://vercel.com/docs/deployments/promoting-a-deployment)。
- 四道否决题复核：更换第二套不同业务数据通过；README 已列三处产品插槽；真实状态/数据及回调可由宿主注入（React / HTML，无需修改源码）；已标注轨道并比较参考站/历史作品。
- 验收范围：真实 React 和 HTML 演示 1440 / 390 / 320px；键鼠、触屏和移动减少动态效果；实际 260px 独立容器、长中文/英文数据与 CSS 主题覆盖。测试脚本 [dot-trials-review.py](../../tests/dot-trials-review.py)、[dual-track-smoke.py](../../tests/dual-track-smoke.py)。未验证原生 Safari / Firefox、真实后端系统与读屏应用。分数为上述场景的设计复审，不是跨所有环境的绝对质量保证。
- 结论：修改前未达90 分；本轮在旧标准的已测试范围达到 90 分线，仍按用户指示保留隔离试验，不加入正式 catalog。

### 最新评分（AGENTS.md 2d38d48，20 项）

遵循新表顺序，原始分 10/8/5/0，原始分小计÷2。前三组和视觉组使用真实桌面/移动截图、长内容、浅暗色状态及关键帧；非跨平台保证。

| 维度 | 原始分 | 实得 |
|---|---|---:|
| 交互（25） | 10 / 10 / 10 / 10 / 10 | 25 |
| 动效（15） | 10 / 10 / 10 | 15 |
| 布局（15） | 10 / 10 / 8 | 14 |
| 视觉美感（20） | 8 / 10 / 8 / 10 | 18 |
| 设计质感（15） | 10 / 10 / 10 | 15 |
| 创意表现（10） | 10 / 10 | 10 |
| **总分** | | **97/100** |

扣分依据：内容适配：长警示需要增加按钮高度（不截断）；构图：短文案下横向按钮略宽；造型字体：棘齿态提示胶囊与刻纹的组合仍稍显密集。其他项：钳口形变、棘齿阅读时间、快速取消重按、宿主回调与真实状态实测清楚。

结论：在上述真实测试范围内达到评分线；保留试验状态，不加入正式作品目录。
