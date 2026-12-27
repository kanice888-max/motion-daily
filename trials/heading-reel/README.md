# 方位卷尺 · Heading Reel

手势与交互操作 / core / 2026-12-27 / 本地隔离试作。滚动式 360° 方位选择器，为地图朝向、全景视角或摄影灯位选择提供连续相对拖动。视觉依据真实方位，不渲染业务场景。向左拖动使方位增加；轻甩产生有限减速，停住再松手不滑动。中线一直指向实际方位。点任意刻度，短促过渡到目标；± 按钮、方向键 1°、PageUp/Down 15°、Home/End 0°/359°，Shift+方向键 5°。Esc、失焦、取消保留最后有效值并终止运动。

## 公开接入
```tsx
import {HeadingReel} from "./HeadingReel"
<HeadingReel label="Lighting azimuth" value={azimuth} coast={false} onChange={setAzimuth}/>
```
```html
<link rel="stylesheet" href="./embed.css">
<md-heading-reel data-props='{"label":"Lighting azimuth","defaultValue":225,"coast":false}'></md-heading-reel>
<script src="./embed.js"></script>
<script>
document.querySelector("md-heading-reel").addEventListener("heading-reel-change",e=>console.log(e.detail.value))
</script>
```

Props：value 可控方位，defaultValue=68（仅初始），任意有限角度归一化为 0–359 整数；label="Heading"；coast=true；disabled=false；className/style；onChange 仅在实际整数变化时发出（HTML detail.value）。外部改变受控值终止旧手势/惯性；受控宿主应同步接受回调。不接受的目标在操作完成后恢复受控值。取消保留最后有效输入，不产生额外提交。减少动态效果禁用惯性并即时点选。HTML 自定义元素由共享 defineWidget 创建和卸载，可通过 setProps(next,false) 更新；不需要宿主预装 React。

局部 CSS 变量：--hr-surface #20282a，--hr-track #192123，--hr-border #394245，--hr-ink #edf1e7，--hr-muted #aebcba，--hr-accent #ffc26c，--hr-radius 18px。React 19 / TypeScript / CSS，esbuild 与现有构建，未新增依赖。运行 npm run build 查看 dist/trials/heading-reel/index.html 与 demo.html；真实控件不依赖站点样式。

## Design Review · V3 · 2026-12-27 · 本地隔离试作验收

- **基准和范围**：本地工作区 HEAD fa01397b9214872985fee6ec3a61c0275336dfab，读取未提交工作区中的 AGENTS.md（SHA256 978E5656947F4BB3EDD2A53F3798EDDA116091CCF12BF82DA71E277EC15D3457）及 DOT.md（FC0A021EA9C83C2041D39D8BF9DDAB004057310B7C5700343A652BDB623155C9）；查阅 MOTION、INTERACTION、PREVIEW 的相关章节。核对本地 37 件正式与 27 件既有隔离试作；未见同一 360° 循环方位卷尺。Crest Slider 是有界数值；Gear Dial 是分区变速旋钮；Lane Scrub 是纵向分档的媒体滑动；Heading Reel 的目标为循环方位轴的直接相对探索与静止捕捉。独立构思，无 Radar、无外部素材或案例。未核实工作区外的未登记选题。
- **交互选择**：方位具有周期性，不应在 0/360 形成假边界。固定中心线和移动刻度带提供连续方向参照，普通绝对滑杆会让临近北向的数值隔在两端。固定 4px/° 不随速度改变位移比例，避免慢下来后坐标漂移；探索靠释放时剩余速度的有限惯性，精调靠缓拖、单击刻度、±1° 按钮和键盘。停顿 100ms 清除剩余速度，反向不混入旧方向速度。所有新输入从当前可见位置开始。点击刻度用短促无过冲的新目标寻位，键盘明确离散命令即时生效；减少动态效果为即时定位、无惯性。旧动画会被新操作、取消或外部受控改值取消。
- **自审返工**：先看裸控件及默认演示。第一帧固定读数和中线的意义明白；保留深灰导航仪表、克制橙色指针及高低刻度。初稿中指针会穿过整条刻度标签，缩短指针后在精确方位停稳不会遮挡字符。实测初稿惯性中的回调读数曾为 260°，卷尺显示 249°（单帧不一致）；V2 将 rAF 内画面、回调和宿主同步刷新，录取约 950ms 连续帧未再发现差异。V3 将轻点原本的瞬时跳转改成可打断的 150–225ms 目标寻位，重新体验连点：第二次按下从当时实际读数接手，最终稳定在第二次点中的目标附近（整数舍入 ≤1°），无旧目标回返。慢拖 80px 停住为 245°；快拖同样距离，实测慢速约 52–53°/s，快速约 346–377°/s，快速松手追加 50–53°，停住松手后保持原值。以上数值取两次实际浏览器采样，因输入时序而变，不是固定参数。
- **本体独立可用：PASS**。地图宿主自己实现方位箭头、场景和读数，本体只提供度数、卷尺、输入和状态；两种格式都通过公开 onChange 或事件同步宿主。独立裸控件与 240px 灯位设置窄栏采用第二配置 225°、coast=false、主题变量换肤；相同页面两实例互不影响，可独立卸载。实际页面中显示的 React / HTML 用法复制到独立页运行，默认 68°、±1°/方向键正确。无公共系统或现有组件改动。
- **视觉完整精致：PASS**。1440 及 390 的浅深主题与裸控件、站点隔离详情、HTML 演示截图复审。速度线只显示当前移动方向和强度，停下即消失；与橙色中线职责不同。读数自身不延迟/排队，0°/359°跨越时刻度连续。240px 换肤、长中英文和动态缩窄后命中有效，无遮挡或横向溢出。成熟视觉模式不冒称发明。
- **实测环境**：本机 Windows 无头 Edge / Playwright，1440×900 与 390×900（移动触屏模拟），浅深色。verify.cjs：8 组独立 React/普通 HTML、8 组实际构建隔离详情和 HTML 演示，共 16 组；evidence.cjs：真实显示的两份接入片段、React/HTML 地图宿主、速度/帧同步、受控替换、指针取消/丢失捕获、动态缩窄后命中。覆盖快速甩动、停住再松手、反向、运行中抓取、新目标寻位、键盘、CDP 触摸拖动/轻触、失焦、禁用、减少动态、外部数值更新与卸载。无相关 JS 错误。截图在 node_modules/.review/heading-reel（本地忽略目录）。没有物理手机或读屏器实测。
- **构建**：npm run build 通过，项目脚本报告 222 个文件 TypeScript 检查通过；仍报告已有 VectorPad/PleatPane 严格类型问题和 Save Pulse 既有字段步进警告，本次未触及。独立验收仅针对试作。运行：node trials/heading-reel/verify.cjs 和 node trials/heading-reel/evidence.cjs（先构建）。
- **版本**：HeadingReel.tsx SHA256 303C93347F785788B0A2F520523419B05BEE9F6B98E5E3696A4C0266A26FD390，CSS SHA256 3C278904924995215ADA8403EA47C78BA1B02CEFD35410DAA33E05283D426E00。按本地规则隔离试作免全量评分；不发布、不转正，独立发布审核不适用。只增加试作目录及 trials.json 一条记录，正式目录不变，未提交 Git 或上传。

## Design Review · 2026-12-27 正式补收录

原作者 Dot，轨道 `core`。基线为本地试作原件，保留创作日 2026-12-27。新入口 [正式详情](https://kanice888-max.github.io/motion-daily/heading-reel/)，旧试作地址继续可用。源码仍在 `trials/heading-reel/`。

**本体独立可用与视觉完整精致均通过。** 地图读数和窄栏使用同一角度接口。中线读数跨越 359° 与 0° 时连续，甩动中能重新抓取，速度线在停止后收回。

修正越过阈值时位移和时间基准不一致的问题。慢移 4px 从 68° 到 69°，松手无续滑。快甩仍有惯性，反向再停住可稳定落定。 Dot 独立视觉审核 **PASS**。复查 1280px 与 375px 明暗主题、两种裸接入、列表、详情和 HTML 演示。

本次四道否决题均通过。① 可更换内容或配置，示例差异见接入记录。② 最小接入和不同布局的宿主沿用上文实测，补测独立复制。③ 两种接入保留公开接口，无须携带站点调参面板。④ 保留原轨道、独立实现与查重记录，已核对本次两库条目。

验证沿用前文原型及宿主记录。Windows 无头 Edge，1440px 与 390px 明暗列表，鼠标、键盘和模拟触屏。运行 `npm run build` 后使用装有 Playwright 的环境执行 `node tests/approved-promotions.cjs`，检查正式卡片、详情、HTML 演示、独立片段和兼容路径。正式与旧路径的嵌入脚本及样式逐字节一致。本地构建的 `embed.js` SHA-256 前缀为 `d3fc8f2e231d`。未做真机或真实读屏器测试。

| 维度 | 按 AGENTS.md 顺序列出的原始分 | 得分 |
| --- | --- | ---: |
| 交互或纯视觉表现 | 10 / 10 / 10 / 10 / 10 / 10 | 30 |
| 运动连续性 | 10 / 10 / 10 / 10 / 10 | 25 |
| 布局与可读性 | 10 / 10 / 10 / 10 | 20 |
| 可用性与无障碍 | 10 / 10 / 10 | 15 |
| 工程与复用 | 10 / 10 | 10 |

技术原分 100，创新 3/5，综合 **98.00/100**。创新依据见上文的操作及画面取舍。评分只涵盖本轮验收范围。
