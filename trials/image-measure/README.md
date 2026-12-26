# 对比探针 · Contrast Probe

隔离试作 / 图片与媒体 / core。原图像测距缺少广泛实际需求，在保留试作 URL 的前提下整体替换为文字叠图的对比度探针。直接在照片上移动文字样本，按区域 13×13 网格读取实际像素亮度，显示黑或白文字在采样网格中的最低对比度；4.5 仅作普通文字对比度参考，不等同于 WCAG 合规认证。读取的图片等比缩小至最长边768px，透明背景按白色合成，域外或禁止跨域的图会如实提示无法读取，不虚报数值。用途：在设计工具、图片编辑器中快速筛选文字位置及黑白颜色。不同于 Chroma Loupe 的单点取色，关注文字区域对比度。独立构思，未调用 Radar，演示图库按共享图库 README 使用。

## 接入
React 19.3.1 / React DOM 19.3.1，无额外依赖：
```tsx
import {ContrastProbe} from "./ContrastProbe"
<ContrastProbe src="/assets/photos/harbor.webp" text="Read" size={24} defaultInk="dark" defaultValue={{x:.5,y:.5}} />
```
普通 HTML：加载 trials/image-measure/embed.js、embed.css，试作旧地址保留。
```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-contrast-probe data-props='{"src":"/assets/photos/harbor.webp","text":"Read","size":24,"defaultInk":"dark"}'></md-contrast-probe>
```
src必填、alt默认空、text默认Aa、value为受控归一化位置，defaultValue默认{x:.5,y:.5}。size为探针区域尺寸百分比（18–42，默认28），ink受控 light/dark，defaultInk默认light，disabled默认false。onChange回传归一化点，onInkChange回传颜色；HTML 事件 contrast-probe-change 与 contrast-probe-ink 的 detail.value 同义。CSS局部变量 --cp-bg:#f1eee8、--cp-ink:#292b28、--cp-accent:#325d45、--cp-warn:#a64424、--cp-radius:15px。源码 ContrastProbe.tsx 与 contrast-probe.css，demo.tsx/embed.tsx。构建 npm ci && npm run build。旧测距接口被整体替换，原历史记录见下及基准提交。

## 历史记录（原版，保留旧评分与审核结论）
## Design Review · 2026-12-26
候选源码 SHA256 082702e06b63238d6086360ebba9ca6051babd4d85cb7d35049593b976bc9614；CSS ed8f6a500cfe3b2194a087bc44c2c8dbd6a7d90775377813263b0fcf09f4ceff。
- **本体独立可用：通过。** 独立最小与文章工具区域宿主，React/普通 HTML ×1440/390/240px×明暗，换图、受控外部点、零值、失效和恢复、不同尺寸缩放、禁用、双实例及卸载均过。默认实测约578.884px；拖至极端、键盘微调、点击指定点、模拟真实触屏取消后可继续。详情与普通 HTML、试作入口8组，复制片段独立加载均通过。
- **视觉完整精致：通过。** A/B 可分辨端点、黄测量线与暗色轮廓让浅色和深色照片均可读。固定可点击 A/B 切换是重叠时必要操作；窄屏按钮自动换行。修复原生触屏高亮，焦点保留；减少动态无过渡。
- **内部独立视觉复审 PASS**：最终源码两项通过，独立双布局/明暗/桌面手机、210px窄宿主无溢出，重合0、实拖、键盘、换图和禁用；取舍对照删除暗边导致浅色拱墙处黄线对比下降，保留。上述触屏为云端模拟，非真机。构建与试作验收通过。

## 2026-12-26 新版设计自审与验收（重做）
基准 `b5abfe5844029f7b26a4decfc2ef8ea0c72d0b15`；旧版两端点距离对于普通照片没有足够使用价值，故整体换为设计中真实常见的文字放位置与对比度检查。删除无关距离与A/B端点，直接让用户搬动文字样本到想用的位置，黑白色块立即改变文字并重新计算区域最低采样对比度。这不是模拟测量，不是严谨的全文WCAG检测。13×13采样有可能漏掉图中极细细节，超出参考线不等于合规。
- **本体独立可用：通过。** 两独立结构、React/HTML、1440/390/240 明暗，换源、受控位置、尺寸、颜色、同页实例、禁用、卸载、无图及失败恢复。两格式详情8组，直接点、拖、键盘、实际色块切换。复制片段从站点运行。单色合成图白字对黑底比值21:1、对白底1:1。CDP模拟触控拖动、取消、恢复，非真机。
- **视觉完整精致：通过。** 图片仍是主视觉，探针矩形范围与字样相符，必要的双边边框便于在明暗照片定位，区域最低采样读数和黑白色块是实际控制，未装配业务外壳。独审发现触屏拖动后80ms首次颜色点击未生成浏览器click；加入触控 pointerup 明确完成单击并按色值去重，保留鼠标&键盘点击，实测第一次即生效。
- 自审通过；对比度探针有明确的设计使用位置，比原测距实用。试作免全量评分；旧版审核记录保留。

**最终内部独立视觉审核 PASS（新版）**：本体独立和视觉完整两项均 PASS；最终构建32站点组、独立双布局两种格式两尺寸明暗/窄容器均通过。边框明确实际采样区域；拖70/70白1.283、黑1.535，键盘与直接点位正确，CDP拖后80ms首次触黑即切换；有明确文字放置价值。 独审创新建议 4/5，仅记录创意取舍，试作不计算全量总分。审核版本 SHA256：ContrastProbe.tsx `78716126067e6ca392632008d31c7f8fc65937e8bf2346a42f41eea986cf92bf`；contrast-probe.css `b3b1ff50dfdb34161d88212dd3d519b77d60b1a307431ac7e16d83d733490ef2`；demo.tsx `317084e5dcff95b60d6d804ef0520e8cbc3be4bd3e9939f1744b70c740505991`；embed.tsx `fe035ac172f018b1a639670e43dfe0024b593d58cb6785b546ba5c8fcd02fbdb`。
