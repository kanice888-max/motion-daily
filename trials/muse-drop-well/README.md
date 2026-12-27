# 文件投放井 Drop Well

把文件拖进虚线井口，松手一圈涟漪确认接收；格式、大小、数量当场校验，接受的文件进队列，被拒的说明原因留在队列里可移除。

- 轨道：original · feedback，隔离试作（2026-12-28）
- 落地：设计素材库、报销附件、工单附件。替代点按钮选文件后才在提交时报错——校验提前到放手那一刻，错在哪一眼可见。
- 来源：独立构思，未使用 Motion Radar 灵感卡，未查素材库/原作/源码。两库查重（catalog 49 + trials 20）无拖放上传类控件；与图片投放框（裁切取景）骨架不同。
- 配色：紫罗兰——素材库是创意工作场景，紫色有活力又不像警告；接受绿/拒绝红只用在队列边线与涟漪上做语义。海蓝变体给报销这类严肃财务语境降温。

## 接入

React（与 demo 不同的第二套数据——工单附件）：

```tsx
import { DropWell } from "./DropWell"

<DropWell
  accept=".png,.jpg,.log"
  maxSizeMB={5}
  maxFiles={4}
  label="添加附件"
  onFiles={files => uploadAll(files)}
  onReject={files => toast(`${files.length} 个文件不符合要求`)}
/>
```

HTML：

```html
<link rel="stylesheet" href="embed.css">
<md-muse-drop-well accept=".png,.jpg,.pdf" max-size="10"></md-muse-drop-well>
<script src="embed.js"></script>
<script>
  document.addEventListener("drop-well-files", e => console.log(e.detail.files))
  document.addEventListener("drop-well-reject", e => console.log(e.detail.files))
</script>
```

## 参数

| 参数 | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `accept` | string | `".png,.jpg,.pdf"` | 允许扩展名，空串不限 |
| `maxSizeMB` | number | `10` | 单文件上限 MB |
| `maxFiles` | number | `6` | 最多接受个数 |
| `duration` | number | `900` | 涟漪时长 ms |
| `tone` | `"violet" \| "ocean"` | `"violet"` | 配色 |
| `label` / `hint` | string | `"上传文件"` / 自动 | 井口文案 |
| `initialFiles` | `DropWellFile[]` | — | 初始队列（挂载时校验） |
| `onFiles` / `onReject` | 回调 | — | 本次接受 / 拒绝的文件 |

事件：`drop-well-files`、`drop-well-reject`（detail.files 为 `{name,size,status,reason?}`）。

## CSS 变量

| 变量 | 默认（violet） | 说明 |
| --- | --- | --- |
| `--dw-bg` | `#f4f1fb` | 井口底色 |
| `--dw-surface` | `#ffffff` | 队列条目底色 |
| `--dw-ink` | `#2a2140` | 文字 |
| `--dw-muted` | `#756d8c` | 次要文字 |
| `--dw-accent` | `#6d4bd8` | 强调/拖入态 |
| `--dw-ok` / `--dw-bad` | `#1e8a52` / `#c0392b` | 接受/拒绝语义 |
| `--dw-radius` | `18px` | 井口圆角 |

源码：`DropWell.tsx`、`drop-well.css`、`demo.tsx`、`embed.tsx`。依赖 react / react-dom ≥ 18，无其他运行时依赖。

## Design Review

- 本体独立可用：通过。组件只含井口与校验队列，场景切换与提示文案在 demo 外层；宿主传 accept/上限与回调即可，真实上传由宿主接管。
- 视觉完整精致：通过。虚线井口、拖入实线点亮、松手涟漪、队列条目逐条落入，首帧/过程/结果都成立。
- 设计自审：校验结果不弹窗、不消失，被拒原因留在条目上，用户改完可移除重投；涟漪颜色直接区分这次投放成败。最值得改善处是真实拖放的手感（拖入深度计数已处理子元素进出）。
- 四道否决：全过（素材库/报销两套数据与规则、宽容器+260px 窄宿主、公开 Props/事件零改码、original 独立实现）。
- 评分（试作免全量，自愿对照）：技术原分 93（交互28/动效23/布局19/可用性14/工程9），创新分 3（放手即校验+涟漪成败反馈明显改善上传确认），综合 91.35。
- 实测：构建通过；Playwright 详情/demo.html/独立宿主/390/调参逐字段（上限改动队列当场重新校验）。未验证：真实文件拖放手感、真实上传进度（宿主职责）。
