# 海岸一日 · 共享示例图片

这组图片由内置 ImageGen 生成，采用写实摄影风格。全部画面均为虚构，不代表真实地点或实拍记录。原始 PNG 留在本机，项目使用 1080 × 720 的 WebP，五张共 507,088 字节。

| 文件 | 内容 | 大小 |
| --- | --- | ---: |
| [harbor.webp](harbor.webp) | 晨光里的红色木船 | 96 KB |
| [citrus.webp](citrus.webp) | 窗边的血橙和水杯 | 135 KB |
| [surf.webp](surf.webp) | 俯拍浪花与冲浪者 | 118 KB |
| [terrace.webp](terrace.webp) | 阳光下的海边拱廊 | 97 KB |
| [sail.webp](sail.webp) | 暮色里的帆船 | 61 KB |

## 在演示中使用

按画面需要选择。React 演示从 `document.getElementById("demo").dataset.photoBase` 读取相对路径，再拼接文件名。HTML 示例和复制代码使用站点的完整资源地址，例如 `https://kanice888-max.github.io/motion-daily/assets/photos/harbor.webp`。构建时页面内的示例会自动换成相对路径，适配子目录、试验别名和本地 dist 目录。离线迁移时保留 assets/photos 的相对位置，或将 src 换成自己的图片地址。

图片只在演示数据里引用。组件接受宿主传来的 src，不依赖这个图库。直接从 TSX 导入 WebP 会被当前构建器编码进脚本，重复使用时请通过 URL 引用。新素材要记录来源，确认可公开分发，避免覆盖已发布的文件名。

## 生成提示词

每张使用以下共同提示词和对应的场景段落。生成后使用 Sharp 等比缩小至宽 1080 像素，WebP 质量 81。

A single full-bleed horizontal 3:2 editorial photograph for a coastal travel journal. Real world observational photography, sophisticated art direction, believable natural light and shadow, quiet finely resolved textures, restrained analog color, subtly grainy 35mm negative. Subject centered within the middle half of the composition so this can crop to a very wide video frame or square. Keep the lower left relatively calm. No typography, logos, watermark, UI, borders, collage, graphic design, illustration, artificial HDR or CGI.

### harbor.webp

Early morning: a weathered coral-red wooden fishing dinghy seen from a high stone quay, floating alone at a slight diagonal on deep petrol blue green harbor water. Cropped pale rope runs to the upper right. The boat has ivory gunwales, worn timber cross seats, and its shadow is clearly visible just below the hull. Genuine ripples interrupt the warm reflections. Strong simple graphic composition, no visible land or people.

### citrus.webp

Late morning still life in a small coastal cafe. Off-white handmade ceramic plate holding two sun-ripened blood oranges, one sliced open to reveal juicy ruby flesh, and one dark green leaf, on a blue and cream striped cotton tablecloth. A clear tumbler of water just behind them refracts sunlight. Candid three-quarter view from above with hard Mediterranean window light, luminous highlights and deep diagonal shadows. Imperfectly laid table, tactile and intimate.

### surf.webp

Bright afternoon on the Atlantic. A spectacular overhead aerial photograph of a single surfer in a black wetsuit lying face down paddling a long butter-yellow surfboard almost vertically across the middle of the frame on a vivid clear teal ocean. The person and board together span roughly one quarter of the image height, sharply defined. A curling diagonal band of foamy breaking wave and sparkling, intricately laced white wash fills the upper left. Sunlight patterns shimmer through the water. No coastline.

### terrace.webp

Late afternoon architectural photograph of a sun-bleached, minimalist modernist Mediterranean house. Looking through one large round topped white stucco arch in the middle of a pale ochre terrace wall toward a narrow stripe of cobalt blue sea and horizon. Worn limestone steps in sunlight to the right. A deep crisp triangle of shadow cuts the wall; a hint of olive tree shadow on the left. Frontal perspective, rich tactile plaster grain, modest lived-in architecture, no people.

### sail.webp

Dusk over a calm coastal bay. A single small traditional sailboat in near silhouette with a taut triangular cream sail, slightly to the right of center on dark copper water. Long lens, soft distant layers of headlands on the left fading to lilac haze and a muted glowing apricot sky. The sun is out of frame. Rippling amber reflection and a delicate wake. Understated, nostalgic, atmospheric, no other boats.
