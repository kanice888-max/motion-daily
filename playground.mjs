// Extend the existing detail template. Both renderers use the same fields and code panels.
export function inlineControls(c, esc) {
  const spec=c.playground
  const icon=path=>`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`
  const arrows={up:0,right:90,down:180,left:270}
  const reset=icon("M3 4v6h6M3.5 10a8.5 8.5 0 1 1 1.9 8")
  const link=icon("M10 13.8a4.8 4.8 0 0 0 6.8 0l3-3a4.8 4.8 0 1 0-6.8-6.8l-1.5 1.5M14 10.2a4.8 4.8 0 0 0-6.8 0l-3 3A4.8 4.8 0 1 0 11 20l1.5-1.5")
  const field=f=>{
    const id="edit-"+f.key
    const label=`<label for="${id}">${esc(f.label)}</label>`
    if(f.type==="text") return `<div class="tune-text"><div class="tune-caption">${label}<span aria-hidden="true"><span data-length></span> / ${f.max}</span></div><textarea id="${id}" name="${f.key}" maxlength="${f.max}" rows="2">${esc(f.default)}</textarea></div>`
    if(f.type==="select"){
      if(f.key==="direction"&&Object.keys(f.options).every(k=>Object.hasOwn(arrows,k))){
        return `<fieldset><legend>${esc(f.label)}</legend><div class="tune-arrows">${Object.entries(f.options).map(([key,name])=>
          `<label title="${esc(name)}"><input type="radio" name="${f.key}" value="${key}" aria-label="${esc(name)}"${key===f.default?" checked":""}><span aria-hidden="true" style="--turn:${arrows[key]}deg">${icon("M12 20V4m-7 7 7-7 7 7")}${esc(name)}</span></label>`).join("")}</div></fieldset>`
      }
      return `<div>${label}<select id="${id}" name="${f.key}">${Object.entries(f.options).map(([key,name])=>
        `<option value="${esc(key)}"${key===f.default?" selected":""}>${esc(name)}</option>`).join("")}</select></div>`
    }
    const limits=`min="${f.min}" max="${f.max}" step="${f.step}" value="${f.default}"`
    return `<div class="tune-scale">${label}
      <input id="${id}" name="${f.key}" type="range" ${limits}>
      <label class="tune-number"><input type="number" inputmode="numeric" aria-label="${esc(f.label)} (${esc(f.unit)})" ${limits}><span>${esc(f.unit)}</span></label>
    </div>`
  }
  const ranges=spec.fields.filter(f=>f.type==="range")
  const fields=spec.fields.filter(f=>f.type!=="range").map(field)
  if(ranges.length)fields.push(`<div class="tune-timing">${ranges.map(field).join("")}</div>`)
  return {
    hint:`<button id="lab-replay" type="button"><span aria-hidden="true">↻</span> 重播</button>
      <select id="preview-width" aria-label="预览宽度"><option value="100%">自适应</option><option value="768px">768 px</option><option value="375px">375 px</option><option value="240px">240 px</option></select>`,
    controls:`<section class="site-section tuning" aria-labelledby="tune-title" data-tuning="${esc(JSON.stringify(spec))}">
      <div class="tune-header"><h2 id="tune-title">调整效果</h2>
        <div class="tune-presets" role="group" aria-label="动效预设">${Object.keys(spec.presets).map(name=>`<button data-preset="${esc(name)}">${esc(name)}</button>`).join("")}</div>
        <div class="tune-actions"><button id="lab-reset">${reset}重置</button><button id="lab-share">${link}<span aria-live="polite">分享配置</span></button></div>
      </div>
      <form class="tune-fields" autocomplete="off">${fields.join("")}</form>
      <dialog id="lab-fallback"><label>请手动复制<textarea readonly rows="6"></textarea></label><form method="dialog"><button>关闭</button></form></dialog>
    </section>`,
    tools:`<div class="tune-files"><button data-code="minimal" aria-pressed="false">最小调用</button>`+
      spec.files.map((file,i)=>`<button data-code="file${i}" aria-pressed="false">${esc(file)}</button>`).join("")+
      `<button id="lab-ai">复制给 AI</button></div>`,
    panels:`<pre data-code-panel="minimal" hidden>${esc(c.react)}</pre>`+
      c.sources.map((source,i)=>`<pre data-code-panel="file${i}" hidden>${esc(source)}</pre>`).join("")+
      `<p class="site-muted">${esc(spec.dependencies)}。React 组件与样式放在同一目录。离线使用 HTML 时，请把 JS 和 CSS 下载到页面所在目录。</p>`
  }
}
