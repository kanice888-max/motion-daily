# Gear Dial · 三档变速旋钮（已收录实例）

> 这是 Muse 于 2026-12-22 创作、经用户特批补收录的实例，不额外占用当日新增创作名额。

一个旋钮、三种速度：按住画圈拖动时，指针所在的那一圈决定档位——外圈微调（×0.25）、中圈标准（×1）、中心快速（×4）。同一次手势里把手指滑到不同圈就能换挡：先在中心大步扫到目标附近，再滑到外圈慢慢对准，不需要按住 Shift 或切换模式。快速甩动松手后旋钮带惯性继续转，逐格经过刻度时读数有轻微的顿挫脉冲；到两端自动停住。

[React 预览](https://kanice888-max.github.io/motion-daily/muse-gear-dial/) · [独立 HTML 页面](https://kanice888-max.github.io/motion-daily/muse-gear-dial/demo.html)

## 操作

- 鼠标/触屏：按住旋钮画圈。标准档转一整圈走半个量程；外圈一圈只走 1/8 量程，中心一圈走两倍量程（会被两端钳住）。
- 键盘：Tab 聚焦后方向键 ±1，Shift + 方向键 ±10，PageUp/PageDown ±10，Home/End 到两端。
- 系统启用减少动态效果（prefers-reduced-motion）时，甩动不再带惯性。

## React + TypeScript

将同目录的 `GearDial.tsx` 和 `gear-dial.css` 复制到项目。需要 React、React DOM 和支持 CSS 导入的 TSX 构建工具。

```tsx
import {GearDial, type GearDialChange} from "./GearDial"

export function Brightness() {
  return <GearDial label="亮度" unit="%" defaultValue={42} onChange={(c: GearDialChange) => console.log(c.value, c.gear)} />
}
```

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `label` | `string` | 名称与无障碍标签，默认「亮度」 |
| `unit` | `string` | 单位，默认「%」 |
| `min` / `max` | `number` | 量程，默认 0 / 100 |
| `defaultValue` | `number` | 初始值，默认 42 |
| `onChange` | `(change) => void` | 每次变化回调，含取整后的 `value` 与当前档位 `gear`（fine/standard/coarse） |

## 普通网页

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/muse-gear-dial/embed.css">
<script defer src="https://kanice888-max.github.io/motion-daily/muse-gear-dial/embed.js"></script>
<md-muse-gear-dial label="亮度" unit="%" value="42"></md-muse-gear-dial>
<script>
  document.querySelector("md-muse-gear-dial")
    .addEventListener("gear-dial-change", e => console.log(e.detail))
</script>
```

JS 已包含 React 运行时，整个页面引入一次即可。用普通块级容器控制最大宽度。

## 设计笔记与来源

2026-12-22 · 只取原则、不复制成品：

- CHI 2018《KnobSlider》研究指出旋钮适合精细调节、滑杆适合快速定位，专业用户会在粗调与细调之间切换形态。Gear Dial 把这种切换压缩进同一个手势：半径即档位。http://www.anneroudaut.fr/papers/kim_CHI18a.pdf
- 数字调音台的旋钮交互案例中，接触点离旋转中心越远、精度越高，并用外圈指示环扩大触控面积、把数值读数放回中心。本组件的外圈微调与中心读数沿用了这一物理直觉。https://www.redmoux.com/case-studies/rotary-design

与普通旋钮的区别：多数数字旋钮只有一种传动比，细调要靠修饰键或长按；这里档位由手指所在的圈决定，换挡不需要松手，档位变化同时点亮对应圈层、图例与右上角读数。

## 设计复盘

发布前按 Design Review 用桌面、移动（390×844）、暗黑外框与拖动后状态截图检查，发现并改进：

- 初版把「微调/标准/快速」标签叠在表盘顶部，与刻度和指针相撞；改为表盘下方的图例胶囊，当前档位反白，表盘内部只留刻度、指针与读数。
- 初版当前档位圈层常亮成大片鲑鱼粉，静止时喧宾夺主；改为只在拖动/惯性转动时点亮，静止时是安静的绿色同心圈。
- 指针初版从中心贯穿到边缘，横切所有圈层；缩短为外段指针，中心读数不再被压住。
- 实测发现合成/已释放指针调用 `setPointerCapture` 会抛错并中断手势，改为容错捕获；惯性速度加上限，避免事件突发时一甩到顶。
- 最终验收：桌面与移动尺寸下初始、快速档到顶、暗黑外框状态均清晰，无截断与横向溢出；明暗切换只影响外层模板。


### 按 design.md 对照更新（2026-12-22）

- **设计取舍**：对照首页 Gear Dial 样例本身（独立圆形轮廓、细密刻纹、亮边与接触阴影）。第一眼应是可转动的实体旋钮与大读数，保留鼠尾草绿环带表达三档的构图。
- **实际差距**：真实组件比首页样例扁平——无厚度与接触阴影、中心无盖面；三组档位说明胶囊+整段提示常驻（design.md 表格明确要求避免），与当前档位徽标重复。
- **修改与复测**：删除三组说明与提示段（操作提示已在 catalog hint），只留当前档位徽标且换挡时环带高亮；表盘放大至 348px，读数 46→56px 等宽数字，加入外圈细密滚花、边缘高光、接触阴影与中心盖面（盖面收至 34% 让快速档环带仍可见）。同条件复拍桌面/390/320 与 250px 缩略，旋钮轮廓与 42% 读数为焦点。
- **验收范围**：正式页与 demo.html、1440/390/320、明暗外框、reduced-motion、既有自动化 16/18（两项失败为转正/首页改版后的旧断言）。未验证：真实触屏设备手感。

### 按 design.md 新版复核（2026-12-22）

- **设计取舍**：希望用户第一眼看到一枚可转动的实体旋钮与大读数；鼠尾草绿盘面、橙色弧与刻度是本件自己的色调，圆形轮廓与三档圈层适合「画圈换挡」的动作。
- **实际差距**：按新版「真实场景第一印象 + 容器适配」复拍桌面/390/320，轮廓、读数、圈层分界与当前档位徽标均可辨，窄容器无溢出、无说明抢焦点，未发现需改的差距。
- **修改与复测**：本轮不改代码，仅补记录；同条件复拍确认与上一轮一致。
- **布局自明（design.md 最终版）**：复核后保留「亮度」参数名与当前档位徽标——前者是产品上下文必需标签，后者是状态读数，均非次级说明；其余说明上一轮已删，本轮不改代码。
- **验收范围**：正式页与 demo.html、1440/390/320、核心转动、明暗外框、reduced-motion。未验证：真实触屏设备手感。

## 测试结果

2026-12-22 本地实测（Node 24，`npm run build` + `npm run preview`，Chromium 自动化 18/18 通过）：

- 外圈四分之一圈约 +3（微调档），中心四分之一圈冲到上限（快速档），档位读数同步切换。
- 标准档快速甩动松手后惯性继续前进；prefers-reduced-motion 下松手即停。
- 键盘方向键、Shift 大步、Home/End 均正常；HTML 嵌入触发 `gear-dial-change` 事件且 detail 正确。
- 触屏弧线拖动可调值；390×844 移动视口无横向溢出。
- Muse 专区显示本试验且正式作品数仍为 01，Dot 专区与 Crest 不受影响；全程无控制台错误。

### Design Review（2026-12-22 重做轮：桌面可见变化）

- **设计取舍**：第一眼是深绿面板上发光的橙色弧与深色中心盖的大读数，表盘像一件仪器；环带深浅说明三档变速。
- **实际差距**：上一轮只补 README，画面零改动；浅绿面板整体发灰发淡，中心读数与环带对比不足。
- **修改与复测**：面板改深绿径向渐变，环带饱和度拉开（浅—中—深绿），中心盖改深绿凸面配奶油色 64px 读数，弧线加粗发光，滚花加深，表盘略放大。键盘调值抽查 42→43 正常。
- **验收范围**：验收范围：1440×1000 与 390×844 截图（改前/改后同条件）、demo.html、reduced-motion + 暗色、键盘/拖动/点击核心交互抽查，无横向溢出、无控制台错误；真实触屏设备手感未验证。
