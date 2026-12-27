# 晷窗移光 · Sill Light

背景与视觉特效 / original / 2026-12-28 / 本地隔离试作。室内、建筑、家居或阅读页的独立氛围层：四扇拱窗的透光面共同投到墙面，窗框保留为真正的缝，不添加与光路无关的高光线。调节位置和倾角时光斑从当前画面接续；柔度改变边缘清晰程度。无需持续运行、拖动手势或外部图像，不抢占宿主输入。

## 接入

React 最小接入（与演示的石灰墙不同）：

```tsx
import { SillLight } from "./SillLight"

<SillLight offset={35} angle={22} softness={2} palette="honey" />
```

普通 HTML（下载本试作的 embed.css、embed.js 后同目录使用）：

```html
<link rel="stylesheet" href="./embed.css">
<md-sill-light data-props='{"offset":85,"angle":-8,"softness":9,"palette":"blue-hour"}'></md-sill-light>
<script defer src="./embed.js"></script>
```

效果作为一块独立装饰；如用作背景，在宿主有定位的容器内将本体设置 position: absolute, inset: 0, height: 100%, aspectRatio: auto；正文由宿主另行布局、设置合适对比度和交互。HTML 自定义元素可设置自身定位并通过 data-props 的 style 传入本体布局。默认宽度 100%，19:12；宿主可覆盖实际高度或宽高比，投影超出画幅时按摄影裁切处理。CSS 变量 --sl-radius 可调整角部。没有业务事件、焦点或键盘入口；调参在演示层提供。

| Props | 范围及默认值 |
|---|---|
| offset | 0–100，默认 66（百分比映射到 232–528 个 SVG 设计坐标单位） |
| angle | -32–32°，默认 -18°；与固定投影斜切共同决定实际形态 |
| softness | 0–10 个 SVG 设计坐标像素，默认 3；实际屏幕像素按视口缩放 |
| palette | plaster（默认）、honey、blue-hour |
| className / style | 宿主可设置公共根节点额外类名和布局 |

非数字、NaN 和无效配色回退默认；超界数字钳位。更新 data-props 或 setProps(next) 原位变化；replay() 重新绘制当前配置，没有持续循环。

公共 CSS 变量：--sl-radius（16px）；--sl-wall、--sl-wall-light、--sl-shade、--sl-sun-top、--sl-sun-bottom、--sl-bounce 提供调色，其缺省分别根据 palette 选择。plaster：#c9b89d / #e5d5b8 / #ae997e / #fff7df / #f7dfac / #fbdb91；honey：#ab7556 / #d5a77e / #795044 / #ffecc4 / #edbd79 / #efb65e；blue-hour：#253b50 / #43586c / #18293d / #9cb9d7 / #6185a7 / #718cb5。

源码：SillLight.tsx、sill-light.css；demo.tsx 与 embed.tsx 使用同一组件；所有图形在源码中独立生成，无外部图片、字体、品牌或运行时依赖。React / React DOM ≥ 18。运行项目 npm run build 后打开 dist/trials/sill-light/index.html 或 demo.html。复验 node trials/sill-light/verify.cjs 及 node trials/sill-light/verify-built.cjs。

## Design Review · V2 · 2026-12-28 · 本地隔离试作

- 构思与查重：先阅读 GitHub main 的 AGENTS.md、DOT.md 与 PREVIEW.md（本地 HEAD db8bdcf1623b0d0e0516327b8a89a2301a6d40d7），比对 49 件正式及开工时 22 件试作。棱镜玻璃为玻璃光片的叠色，经纬织面为互穿金属丝带，潮汐版画为等高线形变、偏光鳞阵为分格反光；本作是具有可识别窗格/整体投影与环境散射的一束建筑光。独立构思，未用 Radar、技术参考库或外部样图。轻量原型先验算相同形态在 0、50、100 及 ±32° 转换后的边界，再实现浏览器可变 CSS 变换；视觉几何与 540ms / 300ms 参数作者自定。
- 交互方式：此件仅作为背景，参数由宿主驱动；不存在可拖动的唯一实体，绑鼠标会与宿主按钮或滚动冲突，而且会造成不明确的页面行为。选择被动透光层，演示仅提供实际可变参数。用户若要根据时间、状态或滚动位置切换光斑，可直接更新 offset 和 angle，缩窄时保持正常的画幅裁切；暂无必要在本体加按钮或面板。没有循环、监听器、定时器或挂载后调度资源，只有有限的原位 CSS 过渡；减少动态效果时即时显现目标。
- 设计自审返工：V1 裸图的透光形态、真实窗框间隙值得保留，但平滑墙面显得单薄，缺少实体墙面的质感；V2 保持光形不变，在光斑与背景上统一加入静态极细纹理（SVG fractal noise），而非随意新增线条或漂浮装饰。比较 node_modules/.review/sill-light/before-grain.png 和 React-1440-light-initial.png；纹理只在贴近观看时可见，光形干净、静态图完整、窗框缝仍明确。新版本在两种宿主全矩阵重新通过。
- **本体独立可用：PASS（作者自审、独立宿主）**。无站点样式：React / 普通 HTML 各 1440/390 × 浅深共 8 组。每组均测试 (1) 普通流式独立插图，(2) 结构不同的实际工作室介绍背景（宿主标题、可点击按钮，背景独立定位、CSS 换肤），按钮点击/模拟触屏输入穿透，外部更换位置、角度、色调和柔度、第二实例自定义太阳色、动态宽度、双实例 gradient ID 隔离及卸载后另一实例正常。240px 窄容器无水平溢出，长中英文标题由宿主正常换行；背景 aria-hidden。
- **视觉完整精致：PASS（作者自审、独立宿主）**。四扇光面与可辨识的留缝为主体，柔光有真实方向与不同漫反射尺度；主形在参数边界内仍完整或符合构图裁切。V2 8组真实变换途中响应（中断前矩阵 x 420.9–421.0；下次目标切换后 421.0–424.6；第三目标落点306，无旧目标恢复），真实画面和控件参数分别核对；极柔/锐光、蓝调/暖阳，减动态切换全 PASS；没有物理设备、真实屏幕或系统后台可视验证。
- **实际项目预览复验：PASS**。最终构建版本在 dist/trials/sill-light/index.html 与 demo.html 各 1440/390 × 浅深共 8 组，短宽240px；逐项实际操作位置、倾角、半影柔度的上下限和三种光色，三个预设、连续调节、焦点保持、重播保留配置、重置、减少动态效果。原位更新未重建控件（预设与滑杆期间根节点相同）。真实分享按钮在剪贴板拒绝测试中输出当前配置至后备对话框，另载新页面的分享链接并核对实际值。两种真实页面生成的 React 与 HTML 片段分别在无站点样式独立宿主重新运行，取得非默认蓝调配置。首次手机自动测试在 tap 完成立即读取属性，未等 React 提交导致失败；改为有界等待真实目标属性后全部通过，未改变组件。试作只含有限过渡，无连续循环；不涉及真机/屏幕阅读器/系统后台的实际测试。
- 复验结果：独立 8 组 + 实际项目 8 组；截图 node_modules/.review/sill-light（忽略目录），包括两个实际页面默认/各预设/240px。完整规则的试作自验，不含正式发布评分或独立发布审核；仅登记本地 trial，不提交、不发布。
- 最终版本 SHA256：SillLight.tsx 4061217616019B5065226E62C5A3D65FC85DE29E0F48870983B6487331CB3EFC；sill-light.css 28475099614D071DCA5870C39CA23B6E8442C5F5E2C3635312EF3FAC14381F5F。

## Design Review · 2026-12-28 · 发布独审

- 基于最新 GitHub main 4cf1ffb51648d0cb8f8928ab3814a84dcb84910c 干净独立克隆重建，独立宿主8组、实际详情与 HTML 8组、两实际配置复制片段均通过。保留已有新记录，与同批色带嵌点隔离发布。
- **内部独立视觉审核：PASS。** 1440/390 × index/demo × 明暗8组，真实调节蓝调→0位/32°/0柔→100位途中反转→0位232px→重置66/-18/3 plaster；中途 x388–404px 连续，减少动态效果 transition 0s，无横向溢出。默认、蓝调、极值截图完整成立。对照 ambient+bounce 后窗格仍成立但失去暖色溢光和墙体真实散射，保留散射层有明确视觉贡献。纯装饰不拦截 pointer，外置精确数值及配色控制合理，不强加鼠标跟随。本体与视觉两项均 PASS。实际发布待验；非正式试作不全量评分。TSX SHA256 4061217616019B5065226E62C5A3D65FC85DE29E0F48870983B6487331CB3EFC；CSS 28475099614D071DCA5870C39CA23B6E8442C5F5E2C3635312EF3FAC14381F5F。
