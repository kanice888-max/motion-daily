# 切角牵引 · Corner Cut

**基础款 / 指针、手势与物理交互**。替代 2026-12-30 的共时窗（Common Window），保留原正式网址、日期与历史源文件，新实现为轮廓编辑而非日程。适用于矢量编辑器、标签/票券生成器、容器或图像遮罩设计。四条切边是可直接操作的对象，调整值明确以短边的百分比计，宿主获得实际可应用的 CSS 多边形。

## React / TypeScript

```tsx
import {CornerCut, cornerCutResult} from './CornerCut'
import {useState} from 'react'
const defaults = {tl:40,tr:0,br:8,bl:26}
function PosterEditor(){
 const [shape,setShape]=useState(()=>cornerCutResult(defaults,.8))
 return <div style={{display:'flex',flexWrap:'wrap',gap:16}}>
  <aside style={{width:265,maxWidth:'100%'}}>
   <CornerCut label="海报轮廓" aspect={.8} value={shape.corners} onChange={setShape}/>
  </aside>
  <article style={{width:120,aspectRatio:.8,background:'#114782',color:'white',clipPath:shape.clipPath}}>Poster 04</article>
 </div>
}
```

## 普通 HTML

```html
<link rel="stylesheet" href="./embed.css">
<script defer src="./embed.js"></script>
<md-corner-cut id="editor" data-props='{"label":"Portrait label","aspect":0.8,"value":{"tl":40,"tr":0,"br":8,"bl":26}}'></md-corner-cut>
<article id="poster" style="width:120px;aspect-ratio:.8;background:#114782;color:white">Poster 04</article>
<script>
const editor=document.getElementById('editor');
const poster=document.getElementById('poster');
editor.addEventListener('corner-cut-change',e=>{
 poster.style.clipPath=e.detail.clipPath;
 editor.setProps({...editor.props,value:e.detail.corners});
});
</script>
```

宿主可以同步使用 `corner-cut-preview` 作临时视觉更新，最终只以 `corner-cut-change` 为准。受控模式须由宿主接纳并以 value 写回；若拒绝提交，宿主应保留旧结果。取消拖动会发出恢复当前已确认值的 preview；正常提交只发一次 change，预览不重复冒充提交。上例实际可由回调驱动真实遮罩，不依赖站点。初始样式可由宿主用相同四角与宽高比生成。

## 参数、事件

| 属性 | 默认 / 范围 | 含义 |
|---|---|---|
| label | Corner chamfer | 可更换可访问名称 |
| aspect | 1.36；0.8–2 | 目标矩形宽/高 |
| defaultValue | tl18,tr6,br32,bl0 | 非受控初始，四角各 0–45（整数%短边） |
| value | 未指定 | 受控四角，未给字段使用默认四角 |
| disabled | false | 禁止操作 |
| onChange / `corner-cut-change` | 回调 / 冒泡事件 | {corners,aspect,clipPath}，提交后发送 |
| onPreview / `corner-cut-preview` | 可选回调/冒泡事件 | 拖中临时轮廓，取消恢复 |
| className / style | 未指定 | 宿主局部定制 |

切边距 = 短边 × 百分比；对角中点两坐标各等于切边距一半。最大45%预留同边两个切角的间隔，避免边交叉。CSS 多边形在宿主宽高比与参数一致时严格等比例，任意缩放仍准确；宽高比变化需传新 aspect 并重新计算结果。仅支持直线斜切、矩形，并非通用矢量路径编辑器。键盘箭头±1、Shift+箭头±5、Home/End 两端，读数可直接输入，Enter 或失焦确认，Esc 取消。多指只响应主指针。

CSS 局部变量：`--cc-surface` #eeede5、`--cc-ink` #222923、`--cc-muted` #70786e、`--cc-paper` #ded9b8、`--cc-paper-end` #b8c7ad、`--cc-grid` #455b4e20、`--cc-outline` #52675a、`--cc-accent` #b94222、`--cc-handle` #fff3d7、`--cc-radius` 18px。祖先 data-theme="dark" 提供深色默认值；内联公开变量优先，各实例独立。

文件：`CornerCut.tsx` 共享本体与计算，`corner-cut.css` 样式，`demo.tsx` 详情页实物标签回调示例，`embed.tsx` 普通 HTML 注册，`Example.tsx` 可复制独立 React 宿主。React/React DOM ≥18，当前仓库 19.3.1；无其他运行依赖。根目录 `npm run build` 构建 `dist/common-window/`，预览 `/common-window/` 及 `/common-window/demo.html`。

## Design Review

- 规则基线：GitHub main `74994021c4c78b3dc7636c4a388bda875d26d205`；AGENTS/DOT、README 相关章节及 design、COMPONENT、INTERACTION、MOTION、PREVIEW。新选题，重抽 Radar。实际 `node scripts/radar.mjs --author dot` 成功读 8 张。12-24-06 的移动边界即控制本体，12-26-07 的边缘准确指向与读数独立，影响最终设计。其他分段更新、液态文字、水波、布局切换等未用于本件，避免干扰精确几何。未查可选技术参考库。
- 选题与两库查重：当前目录内 Crop Gate 针对照片裁切范围，Anchor Tag 标注文档边缘，Zipper Range 时间/数值区间，Focus Band 图像焦域；此作独立生成角部遮罩多边形，编辑四角实际线条并交付可直接应用的输出。与共时窗原任务无重叠，未复用旧实现。独立代码原创。
- 原型：内存验证 24% 斜切中点反算，四种宽高比×四种值的物理边长相等。比较普通 range 输入 + 独立形状预览与直接牵引切线中点；同目标 24% 实际体验，前者数值逻辑成熟且便于键盘，后者对象与操作合一，拖动时实际切边随手移动，无需对应字段。并不声称测得真实用户效率。保留直接手柄、键盘与精确读数，避免用动效延迟几何落点。
- 第一版中央十字圆环与四角没有明确关系，改成低对比中心点；用橙红切面、浅色切下部分、细虚线原轮廓及网格表达材料和切割。真实首屏截图阅读，切线变化立即可见。第一版详情示例实物标签固定580px造成390px横向溢出；改用 minmax(0,1fr) 及百分比宽度，复测通过。分享配置一度因 React 监听器稍晚，首帧未读取宽高比；以链接参数初始化恢复，实际非默认 .8 重新打开两页验证通过。自动复制示例设置只含当前调参字段，因此将四角默认值独立声明，复制后的 React 代码独立编译且能用回调应用结果。
- 强制质量 1 本体独立：通过，两种 React 布局、两种普通 HTML 布局分别将真实 clipPath 接到不同外部标签/海报区；实际验证事件与画面结果、两个实例隔离、精确读数、外部受控更新。独立宿主无站点样式，HTML 只加载 embed.css/js。
- 强制质量 2 视觉完整：首帧、直接拖动、0/45%、窄屏、主题分别查看。边缘高亮、圆点及读数的归属清晰，材料质感不过度模拟；几何立即跟手，只有选中及聚焦高亮短过渡，减少动态效果关闭过渡。

### 实测依据
Node 24、Chromium 158，通过 Playwright 实际浏览器输入及建成资源的本地虚拟路由（不是线上部署），分别截图核对。构建成功，现存其他试作 VectorPad 的已知 TS2305 提示保留。1440×900 和390×900×浅深主题×列表 / React详情 / HTML演示：真实鼠标拉动、键盘 Home/End、主题、无页面横溢。独立 React/HTML 宿主实际结果、事件、两个实例、320px、不同配置/颜色、取消/外部覆写、减少动态效果。普通 HTML 用 CDP TouchStart/Move/End/Cancel 模拟真实触摸；真机、Safari、屏幕阅读器、严格帧率与内存剖析未覆盖。作者未执行正式独审，不把自测作为独审通过。全量验收与评分以最终合并前独立复验为准。

### 作者全量评分（待独审）
按 AGENTS 同版本五组原始项顺序。上述实际浏览器自检覆盖的判断：
- 交互：10/10/10/10/10/10 = 30。入口圆点和切边联动、键盘/数值、回调、两端、失焦和受控更新实测。
- 动效：10/10/10/10/10 = 25。实际再接手、反向与最终回调唯一，几何跟随原位变更；无惯性、持续循环。
- 内容与布局：10/10/10/10 = 20。宽窄、长中文英文、双主题与第二宽高比，外部示例横溢修复后复测。
- 可用性与无障碍：10/8/10 = 14。触控仅由 Chromium CDP 模拟，未验证真实触屏手指遮挡/舒适度；可直接输入和键盘提供等效精确操作。
- 工程复用：10/10 = 10。React/普通 HTML 同源、复制后的当前配置、宿主 CSS 结果、两实例换肤与卸载。

技术原分 99；创新 3（对比常规滑杆，直接牵引实际切线显著降低数值和空间对象之间的对应判断，但不声称发明了几何操作），综合 97.05。四道否决题：①配置不同的示例通过；②两类真实布局、实际输出通过；③仅公开接口通过；④基础款的原创实现、两库查重与直接切线反馈通过。作者结论通过本地自验；正式发布仍须独立评审待发布版本 PASS。

### V2 独审发现项与作者复验（2026-12-31）
独审首轮 REVISE：可见斜向虚线末端原先被装饰圆点截获，点击后不定位。作者复现后关闭圆点的 pointer-events；单独此改动仍因 SVG 默认平头在分数像素处失去命中，进一步将透明操作轨道端帽改为 round。实际桌面鼠标逐一测试四角：从 0 点击轨道末端均为 45，从 0 点击轨道中点均为 22/23（四舍五入像素精度），8 项通过。此改动只影响实际点击命中，不改变造型和几何。正式 PASS 须独审第二轮确认；作者分数仍仅为自验记录。

V2 完整 91 项浏览器回归再跑全部通过，另新增 8 项真实鼠标轨道检查。

### 最终独立视觉审核（Dot 内部独立审核员，PASS）

- 审核对应 TSX SHA256 b5988131dcbe4f4efba0ff31ce2ea60d5b84dd8c52e1d9cc97992210e6c14003、CSS efff113ce6957b1595b795ed4bf125c7620ac3c290089462dda59594df4be7d0、demo d3201752f63e9381fc50e722616751070e7bbe99fe0ceb14a9e0e43889fb6118。独审首轮发现可见轨道末端被装饰圆点和 SVG 平直端帽拦截，实际点击无法到 45%；修订为装饰不接收指针、透明命中轨道圆端，最终独立实测 12 组（列表、详情、HTML × 1440/390 × 双主题）144 条断言全过，末端真实命中并由 0 到 45。
- 独立 React 和普通 HTML 两类宿主、240px 四角均为 45 的独立命中、回调真实裁切标签及外部宽高比 .8 配置恢复均通过。触控模拟取消 45→20→45，重新提交 45→29；减少动态效果、外部受控更新和卸载均正确。首次体验直接牵引橙色切边，对比仅数字输入更直接，数字作为精确备用操作；网格与轮廓层级克制，双主题和窄屏均可读。
- 对照基线：74994021 版本的 1440/390 双主题列表、详情和主要状态截图留存。旧作品为多方日程交集，完全换题为实际图形边界编辑；新作品仅保留与切线、手柄、读数有关系的视觉。两项强制质量通过。独审最终 PASS；未验证真机 Safari、物理触屏和真实读屏。
