# Clasp Confirm · 双向棘齿合拢确认按钮

按新规则（**熟悉槽位 × 原创机制 × 干净 API**）创作：替代“烦人的二次确认弹窗”和“平庸的线性长按进度条”。

## 原创机制与痛点

- **槽位（日常高频）**：危险 / 不可逆操作确认（删除、清空、发版、群发邮件、退款）。
- **机制（区别于 6 大参考站）**：
  1. **双向钳口合拢**：两侧钳壁向中心钥匙孔夹紧（不是普通从左到右进度条）；
  2. **棘齿阻尼过坎**：接近 `detentAt`（默认 `72%`）时模拟机械阻力减速并卡顿一拍，同时**动态揭示真实后果文案**（如“将永久删除 18 个项目”）；
  3. **速度回弹取消**：过坎前松手或 `Esc` 立即按当前位移速度弹簧弹回；
  4. **内联撤销倒计时**：确认后同位置原地切出可点击撤销条，无需额外弹窗或 Toast。

## 3 个真实上线插槽

1. **后台/SaaS 危险区设置页**（删除项目、重置 API Key）
2. **运营/营销工具发布栏**（向大量用户群发通知、上线生产环境）
3. **电商/财务操作条**（订单全额退款、核销券码）

## React + TypeScript（异构示例：退款确认）

```tsx
import { ClaspConfirm } from "./ClaspConfirm"

export function RefundButton({ orderId, amount }: { orderId: string; amount: string }) {
  return (
    <ClaspConfirm
      label={`按住退款 ${amount}`}
      thresholdLabel={`确认退回订单 ${orderId}`}
      doneLabel="已发起退款"
      undoDuration={5000}
      tone="danger"
      onConfirm={() => console.log("refund", orderId)}
      onUndo={() => console.log("undo refund", orderId)}
    />
  )
}
```

## 普通网页嵌入

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-clasp-confirm
  label="按住发布至生产"
  threshold-label="松手取消，合拢立即发版"
  done-label="已发布 v2.4"
  undo-duration="4000"
  tone="primary"
></md-clasp-confirm>
<script>
  const btn = document.querySelector("md-clasp-confirm")
  btn.addEventListener("clasp-confirm", () => console.log("confirmed"))
  btn.addEventListener("clasp-undo", () => console.log("undone"))
</script>
```

## CSS 主题变量

| 变量 | 默认值 | 作用 |
| --- | --- | --- |
| `--md-cc-bg` / `--md-cc-fg` | `#ffffff` / `#18181b` | 按钮底色/文字色 |
| `--md-cc-accent` / `--md-cc-accent-deep` | `#dc2626` / `#991b1b` | 钳口渐变主色 |
| `--md-cc-notch` | `rgba(220,38,38,0.55)` | 棘齿过坎标记色 |
| `--md-cc-done-bg` / `--md-cc-done-fg` | `#18181b` / `#fafafa` | 完成态配色 |
| `--md-cc-radius` | `12px` | 圆角 |
