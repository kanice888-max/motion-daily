# 字偶校距 · Kern Joint

**用途**　为字标、海报标题及短标题做局部字偶间距调整。选中需要修正的两个字，从红色接点直接左右拖动第二个字；完整字样同时显示对应间距。小步精调使用 ± 或键盘，0 恢复该字偶的偏移。它不是字体文件编辑器，也不替宿主自动计算原生字偶距。

## React

```tsx
import { KernJoint } from './KernJoint'
import { useState } from 'react'

export function HeadingEditor() {
  const [spacing, setSpacing] = useState([-7, 0, 3, -4])
  return <>
    <KernJoint text="AVANT" value={spacing} onChange={setSpacing} />
    <h1 style={{fontFamily: 'Georgia', fontKerning: 'none', letterSpacing: 0, whiteSpace: 'nowrap'}}>
      {'AVANT'.split('').map((glyph, i) =>
        <span key={i} style={{marginInlineStart: i ? spacing[i - 1] / 100 + 'em' : 0}}>{glyph}</span>
      )}
    </h1>
  </>
}
```

不同宿主配置：中文标题 `text="山海之间"`、`defaultValue={[0, 7, -3]}`。

## 普通 HTML

```html
<link rel="stylesheet" href="https://kanice888-max.github.io/motion-daily/change-beacon/embed.css">
<md-kern-joint data-props='{"text":"山海之间","defaultValue":[0,7,-3]}'></md-kern-joint>
<h2 id="word-result" style="font-kerning:none;letter-spacing:0;white-space:nowrap"></h2>
<script src="https://kanice888-max.github.io/motion-daily/change-beacon/embed.js"></script>
<script>
  const editor = document.querySelector('md-kern-joint');
  const glyphs = Array.from('山海之间');
  const result = document.querySelector('#word-result');
  function render(spacing) {
    result.replaceChildren(...glyphs.map((glyph, i) => {
      const span = document.createElement('span');
      span.textContent = glyph;
      span.style.marginInlineStart = i ? spacing[i - 1] / 100 + 'em' : '0';
      return span;
    }));
  }
  editor.addEventListener('kern-joint-change', (event) => render(event.detail.value));
  render([0,7,-3]);
</script>
```

宿主通过 React 的 `onChange` 或元素的 `kern-joint-change` 消费完整偏移数组；拖动只产生局部临时预览，松手实际提交改变后的数组一次，取消不提交，数值不变不通知。普通 HTML 元素可用公开的 `setProps({text, value}, true)` 更新受控值。宿主应用数组到自己的文本；为复现组件度量须使用同字体、禁用原生 kerning，并按相同 grapheme 切分。

| 参数 | 用途 |
|---|---|
| text | 必填，2–12 个单行 grapheme，数组长度为字数减一。空、超长或含换行的输入显示有效性提示。 |
| value | 受控间距数组，每项是 0.01em，范围 -14…32；优先于初始值。 |
| defaultValue | 非受控初值，缺项视为 0；换 text 重读初值。 |
| onChange | 变更提交后获得独立数组，非预览事件。 |
| label | 可访问名称和顶部标题，默认「字偶间距」。 |
| disabled | 默认 false；禁用调节与字偶切换，保留画面。 |
| className/style | 公开换肤、宿主接口；CSS 变量见下方。 |

`--kj-paper`、`--kj-ink`、`--kj-line`、`--kj-accent`、`--kj-muted`、`--kj-font`、`--kj-radius` 覆盖默认材质。默认 Georgia 与系统衬线字体退回；外部主题 `data-theme="dark"` 用同样结构。触屏横拖红色接点；其他区域不截断触控滚动。键盘可 Tab 聚焦、方向键 ±1、Shift + 方向键 ±5、PageUp/Down ±5、Home/End 到上下限、Esc 取消未提交的拖动。

## Design Review

- 版本基线：main `74994021c4c78b3dc7636c4a388bda875d26d205`；2026-12-31 原 Change Beacon 名额保留日期、slug 与页面 URL，由新的本体和用途替换原作品；旧源码目录保留作历史查阅，原 HTML tag 不再是该 URL 的当前 API。使用最新版 AGENTS、DOT、README 及 COMPONENT、INTERACTION、MOTION、PREVIEW 和 design 的适用规范。
- 轨道：core。对正式目录与隔离目录按用途、操作对象和输出查重。Aperture Type 是文字揭幕，Line Reveal 是逐行出现，Ink Register 是印刷错位表达，Heading Reel 是角度位置输入。这里输出字偶间距数组，放大字偶与完整字样共同承担精修和校样，不复用其原型。
- Radar：实际运行 `node scripts/radar.mjs --author dot` 读取 8 张；26-07 锚点与标签准确关系、24-06 连续关系、24-01 可中断反馈，启发接点与字形配合、同一结果联动和取消规则，而非复制案例构图。字标间距需同时看局部与整体，直接操纵比脱离字样的数字输入更直接；仍保留步进和键盘让精度不依赖手指。字偶控件不适合正文长段落和字体编辑器。
- 原型采用放大相邻字形、间距轴和整词预览。首轮实测发现字偶靠左显得失衡、静态标尺与数值缺乏直接对应。调整为居中的固定边界与可移动第二字，删除多余标尺和 ADJUST 标签。保留有清晰命中区的红色双向接点，选中的两个字在完整字样上用细线对应，不额外加装饰。
- 作者自检证据为浏览器自动化真实鼠标操作、截图观察、键盘、Chromium 触屏模拟、两套独立宿主。不是实际人群测试；真机 Safari、物理触屏、屏幕阅读器语音及字体文件编辑未验证。不声称可以代替专业字体编辑和字标渲染。
- 实测（Chromium 158）：12 组同版本列表、React 详情和独立 HTML 演示 × 1440/390px × 浅/深色均核对默认 -0.07em、鼠标拖动、键盘细调与无外部横溢，并保存首、中、落点图。另在独立 React/HTML 各测主编辑区及窄侧栏，采用不同语种、主题、色变量和初始数组；宿主实际收到数组并应用到另一处字样。可控外部设置、Esc、HTML 卸载及 React 卸载/重挂载、两实例隔离、320px 动态收窄通过。CDP 真实浏览器触摸取消和完成（非真机）、减少动态效果、无浏览器 pageerror，合计 76 断言。额外 320px 测 12 个宽 W/M 字母、最大 0.32em、空/禁用/恢复、实际复制详情 React 和 HTML 代码均可操作，正反向拖动与快速极值按键准确。比较同一个 0→+0.12em 目标：直接拖动一次与 12 次「+」可得到相同落点；熟练后的速度收益成立，但非真实用户研究。
- 工程验证：`npm run build`（279 TS 文件，现有 VectorPad legacy 类型告警不涉及本组件）、`npm run test:unit` 24/24、`npm run test:smoke` 三套通过（81 组件、240 页面及 MCP 文档）。前次 smoke 在 README 尚未写入时失败，补实际文档后重跑通过。
- 强制质量 ① 本体独立可用：通过两种公开接口、双布局及真实间距消费验证。② 视觉完整精致：居中大字检查与选中细线的上下关系清晰、主题保持一致。继续保留的限制是相同字偶重复时，需要结合下方完整字样和顺序确认位置；复杂连字、书写方向特殊的语言和专业字体度量不在当前范围。
- 四道否决题：① 自定义中英文内容及不同数组有实测，过。② 独立宿主大编辑区和独立侧栏真实应用回调，过。③ 公共 props / events / CSS variables, 无需源码修改或宿主私有节点，过。④ core 扎实的直接字距调节与整词校样有明确用途且两库查重，过。
- 全量作者评分（五组原始分按 AGENTS 表顺序）：交互 [8,10,10,10,10,10] = 29/30；动效 [10,10,10,10,10] = 25/25；布局 [8,10,8,10] = 18/20；可用性 [10,10,10] = 15/15；工程 [10,10] = 10/10。技术原分 97/100。交互扣分：接点在字形基线下，新手可能先点击整字；首次发现仍有学习成本。布局扣分：重复字偶仅靠顺序和整词标线区别，长短字符串横向展示密度不同。创新 3/5：直接在放大的该字偶修改间距且联动整词校样，对常规步进数值方案有可感知收益，但不是全新的专业排字算法。综合 95.15/100。作者自审通过，正式发布须以最终版本独立审核 PASS 为准。
- 最终针对中间帧接手补测：初始 -0.14em，键盘 End 目标 +0.32em，在 180ms 的调整过程重抓接点。以事件捕获时的真实计算 margin 为基准，抓住前 19.8177px、抓住后 20.44px（四舍五入到 0.01em 的误差 0.6223px），实际暂态为 +0.14em 而非目标 +0.32em；反向拖动后准确提交。最后额外 21/21 断言通过，包含预览 0 次事件、松手一次、失焦与外部更新不误提交、特殊字样按字面显示、复制片段实际输入及中间帧接手。修复后完整 76 个浏览器自验也再次通过。

### 最终独立视觉审核（Dot 内部独立审核员，PASS）

- 审核对应 TSX SHA256 2e50c86b5714b0a5034a3a192f2de86b35cddefa1b26b33ab02f055e3c8261f6、CSS 09dc556232096d5dfcc0dd2175a1d94621ccdcac2dfaa8a3f407c6650624bdf7、embed 094dc38e12cc0b6a6e96fc1bff441deea529c09d6121639bec0be4d6572571bd。独立实测 12/12 列表、详情、HTML × 1440/390 × 双主题；拖动 −14→10→−2，释放落点正确，12 次方向键等效到达 −2，页面无横溢和运行错误。四次中途接手测得下一帧位移 −0.42、+0.44、+0.44、−0.61 CSS px，无误提交，末值正确。
- 两类独立 React、HTML 宿主使用宽标题 AVANT 与 260px 中文侧栏：CDP 触摸取消恢复原值，实际提交 5 与 17 后宿主字间距分别更新 1.8px、6.12px；复制的详情片段也通过触控取消和提交。首眼观察先于阅读作者结论：红色双向把手直接对应字偶，实际连续字距与下方整词关联明确。
- 对照基线：重做之前从 74994021 的真实列表和详情留存了 1440/390 双主题首帧、操作中与落定画面。旧版着重长文差异定位；新版解决完全不同的字距精修，视觉焦点不再散落于多个数据指标。两项强制质量通过，独审结论 PASS。真实触屏、Safari、读屏及复杂文字整形未验证，不把软件模拟或审稿偏好当用户研究。
