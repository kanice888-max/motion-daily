# 扇面选卡 Fan Pick

轨道：original · 分类：cards · 创作日：2027-01-02

一叠候选卡共享一个低位轴心。靠近、键盘聚焦或点一下，整叠展开成扇，每张候选的
颜色与标题都能一眼扫到；点选后，选中卡转正、上抬到最前定版，其余卡在后方重新
排弧；离开即收拢。预览（展开比较）与决定（点选）是两个分开的动作，不必打开
新页面或弹窗就能完成一次选择。

## 落地场景

- 相册 / 作品集封面选择：侧栏里一叠封面候选，展开比较后点选定版。
- 模板与主题选择：简历、幻灯片、海报模板的紧凑选择器，替代占满整页的网格。
- 卡面 / 票面选择：支付卡面、会员卡、课程封面等「从一小叠里选一张」的槽位。

它替代的是「网格平铺所有候选」或「轮播一张张翻」：前者占地大，后者看不到全貌。
扇面在极小占地里同时给出「有几张」和「每张大概是什么」，把翻找变成一眼扫视。

## 候选与淘汰

- 扇面选卡（cards / original，本件）：补 cards 分类缺口，机制与近期作品无同构。
- 撤销暂存架（feedback / original）：删除后条目折进带倒计时的撤销架。feedback
  已有 4 件且与静默通知同族，暂缓。
- 批量操作条（layout / original）：多选后浮起的操作条。layout 已有 4 件且亮点
  偏弱，淘汰。

## 灵感来源与查重

Motion Radar 抽象卡 2027-01-02-03「怎样让一叠东西在不摊开的情况下也能被一眼
比较？」：共享低位轴心、角度即层级、预览与决定分开，这三条规律直接决定了本件
的机制；成品是带选中态语义的选择器（radiogroup、受控/非受控、回调），不是
装饰性卡堆。未查阅原作、素材库或源码。今日共浏览 8 张卡，其余未采用。

与标杆库的距离：React Bits 的 Bounce Cards / Card Swap / Stack 是展示型卡堆
（弹入、自动轮换、拖甩），没有「定版选中」的业务语义与键盘单选模型；本件把
扇面做成可接入真实状态的选择控件。库内查重：叠层头像是头像重叠展示，折叠归档
卡是单卡折叠，牵引分流是拖拽分流，均与本件的扇面选择机制不同构。

## React 接入（第二套业务数据：课程封面）

```tsx
import { FanPick, type FanPickItem } from "./FanPick"

const courses: FanPickItem[] = [
  { id: "sketch", title: "速写入门", meta: "12 节 · 零基础", from: "#d9b87f", to: "#8a5f2c" },
  { id: "color", title: "色彩构成", meta: "9 节 · 进阶", from: "#c77f9e", to: "#732f4d" },
  { id: "type", title: "字体排印", meta: "10 节 · 进阶", from: "#7f9ec7", to: "#2f4d73" },
  { id: "photo", title: "手机摄影", meta: "8 节 · 零基础", from: "#7fc7b4", to: "#2f7361" },
]

export default function CourseCoverPicker() {
  return (
    <FanPick
      items={courses}
      defaultValue="color"
      spread={12}
      scheme="slate"
      label="选择课程封面"
      onChange={(id, index) => console.log("picked", id, index)}
    />
  )
}
```

demo.tsx 使用另一套数据（相册封面），验证换行业后机制不变。

## HTML 接入

```html
<md-muse-fan-pick data-props='{"items":[{"id":"a","title":"雾港清晨","meta":"128 张","from":"#7fb2d9","to":"#2c5f8a"},{"id":"b","title":"松林小径","meta":"86 张","from":"#7fae7a","to":"#2e5d3a"}],"value":"a","label":"选择封面"}'></md-muse-fan-pick>
<script>
  document.querySelector("md-muse-fan-pick")
    .addEventListener("fan-change", e => console.log(e.detail.id, e.detail.index))
</script>
```

`el.replay()` 展开扇面并切到下一张；调参层覆盖 `data-props` 时保留已缓存的
`items`，不会把扇面清空。

## API

| Prop | 类型 | 默认 | 说明 |
| --- | --- | --- | --- |
| `items` | `FanPickItem[]` | 必填 | `{ id, title, meta?, from, to, ink? }`，卡面渐变由宿主给色 |
| `value` / `defaultValue` | `string` | 首项 | 受控 / 非受控选中 id |
| `onChange` | `(id, index) => void` | — | 点选或方向键改变选中时触发 |
| `spread` | `number` | `12` | 展开时相邻卡角度（度），内部钳制 2–18 |
| `scheme` | `"slate" \| "ink" \| "moss"` | `"slate"` | 框体配色 |
| `size` | `"comfortable" \| "compact"` | `"comfortable"` | 卡片尺寸 |
| `expanded` / `defaultExpanded` | `boolean` | — / `false` | 受控展开；缺省时悬停、键盘聚焦、首点展开 |
| `label` | `string` | `"选择一张"` | radiogroup 无障碍名称 |
| `emptyText` | `string` | `"暂无可选项"` | 空数据文案 |

键盘：方向键 / Home / End 移动选中并聚焦（roving tabindex，radiogroup 语义）。
`prefers-reduced-motion` 时取消过渡，状态仍完整可读。

## CSS 变量

| 变量 | 默认（slate） | 用途 |
| --- | --- | --- |
| `--md-fp-surface` | `#eef1f4` | 框体底色 |
| `--md-fp-ink` | `#1d2733` | 主文字 |
| `--md-fp-muted` | `#68778a` | 次要文字、轴心点 |
| `--md-fp-border` | `#d5dce4` | 分隔线 |
| `--md-fp-accent` | `#4f46e5` | 选中描边与焦点环 |
| `--md-fp-radius` | `16px` | 卡片圆角 |
| `--md-fp-card-w` | `152px` | 卡片宽度上限 |
| `--md-fp-shift` | `50%` | 展开时每步横向位移（以卡宽计） |

覆盖 3–5 个变量即可适配浅 / 深 / 品牌主题（demo 的「深色」开关即用变量覆盖）。

配色理由：框体用冷静的石板灰蓝，让候选卡自身的颜色成为比较对象；选中描边用
靛蓝，与任何卡面色都不撞，语义是「已定版」而不是装饰。

## Design Review

环境：本地构建后 Playwright Chromium，桌面 1100×900、移动 390×780（触摸模拟）、
列表页、HTML demo、reduced-motion；自动化输入 + 截图核对。真机触摸手感未验证。

四道否决题：①换数据——相册封面与课程封面两套数据均实测成立；②三插槽——
封面、模板、卡面三处见上；③零改码——只用 Props / data-props + 回调 / 事件接入；
④轨道校验——original，扇面角度即层级 + 预览/决定分离，与标杆库展示型卡堆及
库内作品无同构。

量化评分（20 项原始分，每项 10/8/5/0）：
- 合理的交互 30：10,10,10,8,10,10 → 29（空数据有文案但无重试入口，扣 1 档）
- 动效流畅性 25：10,10,10,8,10 → 24（中途反向靠 CSS 过渡接续，未做速度继承）
- 排版与布局 20：10,10,8,8 → 18（内侧卡标题被遮挡一半，长标题在窄屏换行）
- 可用性与无障碍 15：10,10,10 → 15
- 工程质量 10：10,10 → 10
技术原分 96，创新分 3（角度即层级、预览与决定分离，明显改善小叠选择），
综合总分 96×0.95+3 = 94.2。

独立设计评审：视觉美感可接受（扇面构图干净，内侧卡遮挡是机制固有代价）；
设计质感优秀（轴心点、选中描边与勾选标记语义一致）；创意表现优秀（展开即
比较、点选即定版）；动效美感可接受（错峰展开自然，收拢无错峰略平）。

实测记录：悬停展开、点选定版、方向键移动、调参 spread 时自动展开可见、
390px 无组件级横向溢出、列表预览可直接点选、控制台零错误。首版扇面过窄
导致非选中标题不可读，已改选中卡居中转正 + 其余对称重排弧并加大位移后复测。

视觉效果评审（独立子智能体）：初审「修完再过」——侧卡身份被遮、390px 裁切、
列表顶部裁切、信息重复与无意义圆点、五色玩具感；据此新增悬停/聚焦侧卡预览
（上抬 + 底部栏预览 + 「预览 ·」前缀）、窄屏位移收窄、舞台加高、删圆点与复述、
非选中卡降饱和。复审「通过」，五条均确认解决，调参三字段实测即时可见。
