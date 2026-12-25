# 弹性抽屉 Spring Sheet

`core` · layout · 隔离试验（2026-12-25）

底部抽屉带一点过冲升起，遮罩同步变暗；拖抓手下滑、甩出、点遮罩或按 Esc 收起。落地筛选面板、分享菜单、操作菜单，替代整页跳转和无手势的静态弹层。

## 灵感与转化

取用 Motion Radar 灵感库一张抽象卡，问题是「如果面板的开合带着一点过冲，等待感会变成期待感吗？」转化思路：把过冲做成可调参数（`overshoot`），入场加速上冲、轻微越过落点再稳住，关闭更快收回；再补上真实抽屉该有的拖拽收起、速度判定与遮罩。未查阅素材库，未追溯原作。

## 最小调用

```tsx
<SpringSheet open={open} onOpenChange={setOpen} label="筛选">
  {/* 宿主内容 */}
</SpringSheet>
```

宿主提供 `position: relative` 的容器（手机框、卡片、页面区）与触发按钮、业务内容；组件负责遮罩、抽屉表面、抓手拖拽、过冲入场与收起状态。React 与 HTML 同源，HTML 事件 `spring-sheet-change`，`detail.open`。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `open` / `defaultOpen` | boolean | — / false | 受控 / 非受控开关 |
| `onOpenChange` | (open) => void | — | 开关回调 |
| `label` | string | 面板 | 无障碍名称 |
| `overshoot` | number | 18 | 入场过冲 px（0–24） |
| `tone` | "paper" \| "ink" | paper | 配色 |
| `children` | ReactNode | — | 抽屉内容，宿主决定 |

CSS 变量：`--md-sheet-bg`、`--md-sheet-fg`、`--md-sheet-accent`、`--md-sheet-radius`、`--md-sheet-scrim`，均带默认值，宿主覆盖即可换肤（演示深色即覆盖 bg/fg）。

第二套数据（分享菜单，demo 为职位筛选）：

```tsx
<SpringSheet open={share} onOpenChange={setShare} label="分享" tone="ink">
  <button>复制链接</button><button>邮件</button>
</SpringSheet>
```

HTML：`<md-muse-spring-sheet></md-muse-spring-sheet>`，`data-props` 传 `overshoot`/`tone`，`replay()` 重播开合。

## 两种布局实测

1. 职位列表卡内筛选抽屉（demo）：宿主列表+触发钮，抽屉内类目胶囊与确认钮。
2. 活动卡片分享抽屉（demo 切换）：同一组件换内容为 2×2 分享格，深色变量换肤。
另在独立 HTML 演示（demo.html）以嵌入元素接入，参数与事件一致。

## 四道否决

1. 内容可替换：筛选/分享两套内容、深浅变量均成立。
2. 两种真实布局：列表卡与活动卡实测（见上）。
3. 零改码接入：只用公开 Props/children 与 data-props。
4. 轨道与独立实现：core 成熟模式独立编写；两库查重无底部抽屉机制（通知、步骤轨、扇形卡组均不同骨架）。

## Design Review

- 两项强制质量：本体与演示分离（触发钮、业务内容在宿主/演示层，去掉包装抽屉独立可用）；视觉简洁，抓手、遮罩、圆角层级清楚，无次要标签堆叠。
- 量化评分 93：交互 28 / 动效 24 / 布局 19 / 可用性 14 / 工程 9（扣分：无焦点陷阱、拖拽仅抓手区、内容高时内部滚动未单独截图）。
- 实测：本地构建通过，自动化 10/10（默认打开、拖下滑收起、重开、Esc、分享布局、调参自动重开可见、demo.html、390 无溢出、reduced-motion、无控制台错误），截图目检桌面/390/深色。
- 未验证：真实触屏甩出速度判定、读屏顺序。
