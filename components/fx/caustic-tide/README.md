# 潮光折影 · Caustic Tide

**original · 背景与视觉特效**。以缓慢移动的光密度脊线营造暗水折光的空间感；为宿主前景留下低对比区域。它不是精确的流体模拟，也不是可操作的水面。无需业务回调；宿主保留前景的排版、点击及阅读顺序。

## React

```tsx
import { CausticTide } from "./CausticTide"
export function ReadingCard() {
  return <div style={{position:"relative",maxWidth:320}}>
    <CausticTide quiet="right" motion="still" />
    <a href="/reading" style={{position:"absolute",right:"8%",top:"45%",color:"white"}}>Quiet hours</a>
  </div>
}
```

## 普通 HTML

```html
<link rel="stylesheet" href="./embed.css">
<div style="position:relative;max-width:320px">
  <md-caustic-tide data-props='{"quiet":"right","motion":"still"}'></md-caustic-tide>
  <a href="/reading" style="position:absolute;right:8%;top:45%;color:white">Quiet hours</a>
</div>
<script src="./embed.js"></script>
```

- `quiet`：left（默认）、right、center、none；留白仅降低光密度对比，不裁切画面。
- `motion`：flow（默认，18秒无缝相位周期）、still（确定性第一帧；回到 flow 从该帧继续）。
- CSS 变量：`--caustic-base` #0c1c23、`--caustic-halo` #226353、`--caustic-light` #afefd6、`--caustic-aspect` 8/5、`--caustic-radius` 0px；实例可分别换色、比例与圆角。
- React 自身的 className/style 可外传；HTML 元素 data-props 或 setProps 更新，replay() 重新开始。无业务事件。
- 所有图形由 Canvas 2D 实时生成，React / React DOM ≥18，无外部资源。源码 CausticTide.tsx、caustic-tide.css、demo.tsx、embed.tsx；dist 下同源 embed.js/embed.css。Node 24，npm ci 与 npm run build。
- 减少动态效果使用第一帧；离屏/页面隐藏不连续计算；卸载停止动画、观察器、监听并释放画布。

## Design Review

2027-01-01。按 AGENTS.md、DOT.md、COMPONENT.md、MOTION.md、PREVIEW.md、design.md 执行，Radar 8 张。2027-01-01-04 固定参照、物理变量显形启发把折射光的动势约束在稳定画幅；2026-12-31-03 中的安静与局部变化启发避免全幅滥用高光；2026-12-24-02 印证离屏停止。其余卡未采用，无原作、源码或资产访问。

选题对照：卡片决定堆叠与 Tuck Card/Tether Triage 接近；破碎字形与 Ink Register/Particle Type 接近；选取背景折射光。查 catalog、trials 与已知在做方向：Prism Glass 是静态斜向棱镜、Polar Scales 是离散鳞片、Loom Surface 是带状编织；本作是连续折射光密度，无离散模块或业务参数。原型对照同尺寸 680×420：关闭折射只剩近乎均匀的色面，开启后出现发光脊线；六波方向与双线性散射比四波更细腻不规则，再以留白保住宿主文字。两种宿主为带前景标题/按钮的页首与方形阅读卡，而非演示壳。验收记录以下续补。

### 作者自审（候选版）
- 浏览器自动化输入实测：1440×940、390×940 × 浅/深主题 × 列表、React详情、独立HTML 12组；228项相关断言（含独立双布局）。列表快速切静态/流动；详情两项公开参数、全部三预设、重播、重置、分享与复制代码。静态第一帧确定性；留白左右像素亮度区域反转，中央与全幅差异可见。复制的实际 React 和普通 HTML 片段分别挂载在320px裸宿主，260×163静态像素哈希相同。初次构建遗漏 README 及预设字段，补齐后 npm run check 6/6，test:browser 2/2（83项注册、37历史路由），保留既有 VectorPad 类型警告，无本作构建错误。
- 两种真实宿主：跨宽页首叠加标题及真实按钮（点击结果实际改变），方形阅读卡右侧放正文。React、无预装 React 的 HTML 各两种布局，独立换色 #281b34/#805983/#f0c49a，保留实际阅读和按钮；无需外层站点样式。320/390与桌面及连续 resize 200→640，内部采样保持比例及上限；HTML 外部 setProps、异常配置回退、暂停/恢复、实际离屏/再次可见、模拟 document.hidden、减少动态效果、两实例独立及卸载重挂均通过。无 JS 错误；3.5秒实测105次绘制，间隔中位33ms、最大50.9ms（当前云端 Chromium，非真实设备性能保证）。
- 本体独立可用：通过，宿主能布置真实内容，不拦截前景按钮。视觉完整精致：通过，暗色背景和柔焦亮脊来自同一折射密度，无静止分割线；前景区域稳定、亮光有动势。对照四波的规则网格，调整波方向及频率后交叉形状更有机；透光边缘在大幅放大时偏柔，适合背景不适合精密光学图。首帧与过程实际截图、停稳/重播对比，未将技术通过当作外部用户反馈。
- 四道否决题：通过（第二套配置与演示不同，两宿主有真实前景及动作，仅公开接口，两库核对且独立实现）。本作不承诺业务输出；减少动态效果不播放非必要配饰。
- 全量技术评分（20项按规范组顺序）：视觉替代交互 [10,10,10,10,10,10] =30；运动 [10,8,10,10,10]=24；可读布局 [10,10,10,10]=20；可用性 [10,8,10]=14（真实触屏设备未测，仅 Chromium touch 模拟，背景自身不截取输入）；工程复用 [10,10]=10。技术原分98，创新3（可读留白与连续光密度相结合，相对于均匀动画背景明显改变表达和文字位置），综合96.1。未实测 Safari、真机、读屏器及低端GPU长期负载。
- 追加循环实测：20.5秒持续可见，612个连续绘制样本；采样平均 RGB 帧差中位2.21、99分位2.49、最大3.43，完整周期无突跳；没有改动生产代码。所有独立宿主用虚构文案。

### 内部独立视觉审核 · PASS
审核顺序先体验后读作者记录。版本核心 SHA256 `d2989260ceddf94cd81548ba26219a9ed756a811d5853f3b73428efbd406dffb`，CSS `ae0704247df830ab4c6b96200a02e89523bc356d860d91f67f4929c5c0c2613b`。审核员在真实构建的 /docs/、详情、独立 HTML 及独立 React/HTML 两种宿主实测 1440×940 / 390×844，双主题；列表流动→静态→恢复均通过。920×575 / 354×221 呈现主视觉，真实 Explore 点击变 Opened；320×320 阅读卡自定义紫桃色、右侧文字清楚。320px 视口内 284px 宿主无溢出；减少动态效果静态帧稳定。
第一眼为暗水中游移焦散光网，不误解为可操纵水面。取舍比较同一前景下左/右/全幅留白，静态左右各30%区域平均RGB分别 26.13/48.09、49.41/26.05、52.29/50.89；左侧留白保护文字，右/全幅对同一左排版有干扰，因而应按宿主排版配置。中央呈对称留白。两项强制质量分别 PASS；920px纹理有意柔化，适合背景，不适合精密图。未测真实设备、Safari、读屏及低端GPU长期负载。最终独立判定 PASS，不改作者代码。

最终工程回归另运行 `npm run test:motion` 1/1（既有 Line Reveal、Tideprint 连续性）。
