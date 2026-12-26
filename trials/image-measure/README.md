# 图像测距 · Image Measure

隔离试作 / 图片与媒体 / core。两端点使用归一化坐标，实际原图欧氏像素距离由 naturalWidth/naturalHeight 计算；不是物理尺寸。缩放保持坐标，选端点后点击图片、拖动或方向键均可调整；Shift 方向键步进 5%。独立构思，复核两库名称、测量能力及拖动反馈，未见此测距机制；未调用 Radar。演示使用仓库共享图库 terrace.webp；第二宿主使用 harbor.webp、citrus.webp、surf.webp，授权和来源参见 assets/photos/README.md。

## 接入
React 19.3.1 / React DOM 19.3.1，无额外依赖。导入 ImageMeasure.tsx，依赖 components/shared/reuse.tsx 的 useValue。
```tsx
<ImageMeasure src="/assets/photos/harbor.webp" alt="木船" defaultValue={[{x:0.2,y:0.25},{x:0.7,y:0.75}]} onChange={r=>console.log(r.pixels)} />
```
```html
<link rel="stylesheet" href="./embed.css">
<script type="module" src="./embed.js"></script>
<md-image-measure data-props='{"src":"/assets/photos/harbor.webp","alt":"木船","defaultValue":[{"x":0.2,"y":0.25},{"x":0.7,"y":0.75}]}'></md-image-measure>
```
普通 HTML 事件 image-measure-change 的 detail.value 包含 points 与 pixels；业务方可传 value 并处理 onChange，实现受控数据。图片加载失败、空 URI 时显示占位，换有效图片恢复。

| 参数 | 默认 |
|---|---|
| src | 必填 |
| alt | 空字符串 |
| value | undefined（非受控） |
| defaultValue | [{x:.27,y:.35},{x:.72,y:.62}] |
| disabled | false |
| onChange | undefined |
| className / style | undefined |

CSS 变量：`--im-accent:#f5df85`、`--im-ink:#202825`、`--im-surface:#f0f0e5`、`--im-marker:#202825`、`--im-shadow:#151c1b`、`--im-radius:12px`。入口 demo.tsx / embed.tsx；源码 ImageMeasure.tsx / image-measure.css；仓库根目录 npm ci、npm run build，产物 dist/trials/image-measure。

## Design Review · 2026-12-26
候选源码 SHA256 082702e06b63238d6086360ebba9ca6051babd4d85cb7d35049593b976bc9614；CSS ed8f6a500cfe3b2194a087bc44c2c8dbd6a7d90775377813263b0fcf09f4ceff。
- **本体独立可用：通过。** 独立最小与文章工具区域宿主，React/普通 HTML ×1440/390/240px×明暗，换图、受控外部点、零值、失效和恢复、不同尺寸缩放、禁用、双实例及卸载均过。默认实测约578.884px；拖至极端、键盘微调、点击指定点、模拟真实触屏取消后可继续。详情与普通 HTML、试作入口8组，复制片段独立加载均通过。
- **视觉完整精致：通过。** A/B 可分辨端点、黄测量线与暗色轮廓让浅色和深色照片均可读。固定可点击 A/B 切换是重叠时必要操作；窄屏按钮自动换行。修复原生触屏高亮，焦点保留；减少动态无过渡。
- **内部独立视觉复审 PASS**：最终源码两项通过，独立双布局/明暗/桌面手机、210px窄宿主无溢出，重合0、实拖、键盘、换图和禁用；取舍对照删除暗边导致浅色拱墙处黄线对比下降，保留。上述触屏为云端模拟，非真机。构建与试作验收通过。
