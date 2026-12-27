(() => {
  // When browsing the built folder directly, resolve directory links to HTML.
  if(location.protocol==="file:"){
    for(const anchor of document.querySelectorAll("a[href]")){
      const url=new URL(anchor.href)
      if(url.protocol==="file:" && url.pathname.endsWith("/")){
        url.pathname+="index.html"
        anchor.href=url.href
      }
    }
  }
  // Local candidates have no published embed URLs; keep copied usage usable on the current machine.
  if(location.protocol==="file:"||["localhost","127.0.0.1","[::1]"].includes(location.hostname)){
    const snippet=document.querySelector('pre[data-code-panel="html"]')
    if(snippet){const local=location.protocol==="file:"?"./":new URL(".",location.href).href
      snippet.textContent=snippet.textContent.replace(/https:\/\/kanice888-max\.github\.io\/motion-daily\/(?:[a-z0-9-]+\/)+(?=embed\.(?:js|css))/g,local)}
  }
  const root=document.documentElement
  const toggle=document.getElementById("theme-toggle")
  const themeText=document.getElementById("theme-text")
  const applyTheme=(theme,save=false)=>{
    root.dataset.theme=theme
    const dark=theme==="dark"
    toggle.setAttribute("aria-pressed",String(dark))
    themeText.textContent=dark?"浅色模式":"暗黑模式"
    if(save)try{localStorage.setItem("motion-daily-theme",theme)}catch{}
  }
  applyTheme(root.dataset.theme==="dark"?"dark":"light")
  toggle.addEventListener("click",()=>applyTheme(root.dataset.theme==="dark"?"light":"dark",true))
  // The finder links across both collections without changing gallery filters.
  const find=document.getElementById("find-work")
  if(find){
    const saved=document.getElementById("saved")
    const list=document.getElementById("find-results")
    const rows=[...list.querySelectorAll("[data-match]")]
    const favorites=new Set()
    const key="motion-daily-favorites"
    try{ for(const slug of JSON.parse(localStorage.getItem(key)||"[]")) favorites.add(slug) }catch{}
    let onlySaved=false
    const refresh=()=>{
      const words=find.value.toLowerCase().trim().split(/\s+/)
      saved.setAttribute("aria-pressed",onlySaved)
      let count=0
      for(const row of rows){
        const star=row.querySelector("button")
        const liked=favorites.has(row.dataset.slug)
        star.setAttribute("aria-pressed",liked)
        row.hidden=(onlySaved&&!liked)||words.some(word=>!row.dataset.match.includes(word))
        if(!row.hidden) count++
      }
      list.querySelector("[role=status]").textContent=count?count+" 件作品":onlySaved?"暂无匹配的收藏":"没有找到作品"
    }
    const dialog=find.closest("dialog")
    const show=()=>{dialog.showModal();find.focus();refresh();list.hidden=false}
    document.querySelector(".finder-open").addEventListener("click",show)
    document.addEventListener("keydown",e=>{
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"&&!dialog.open){
        e.preventDefault()
        show()
      }
    })
    const open=()=>{refresh();list.hidden=false}
    find.oninput=open
    find.onfocus=open
    find.onclick=open
    saved.onclick=()=>{onlySaved=!onlySaved;open()}
    list.onclick=e=>{
      const row=e.target.closest("button")?.closest("[data-slug]")
      if(!row)return
      const slug=row.dataset.slug
      if(favorites.has(slug))favorites.delete(slug);else favorites.add(slug)
      try{localStorage.setItem(key,JSON.stringify([...favorites]))}catch{}
      refresh()
      if(row.hidden)find.focus()
    }
    dialog.addEventListener("keydown",e=>{
      if(e.target===find&&e.key==="Enter")list.querySelector("div:not([hidden]) a")?.click()
    })
  }
  const gallery=document.querySelector(".gallery")
  if(gallery){
    const tracks=[...document.querySelectorAll(".track-tab")]
    const categories=[...document.querySelectorAll("button.category-tab")]
    const collections=[...document.querySelectorAll(".collection-tab")]
    const rows=[...gallery.querySelectorAll(".gallery-item")]
    const empty=document.getElementById("archive-empty")
    const loaded=new Map()
    function asset(url,type){
      if(loaded.has(url))return loaded.get(url)
      const promise=new Promise((resolve,reject)=>{
        const e=document.createElement(type==="css"?"link":"script")
        if(type==="css"){e.rel="stylesheet";e.href=url}else{e.src=url;e.async=true}
        e.onload=resolve;e.onerror=reject;document.head.append(e)
      })
      loaded.set(url,promise);return promise
    }
    function mountQuick(stage){
      const form=stage.closest(".site-stage").querySelector("[data-gallery-controls]")
      if(!form)return
      const spec=JSON.parse(form.dataset.galleryControls)
      const widget=stage.querySelector(spec.tag)
      if(!widget)throw Error("Gallery preview is missing its widget")
      let props=JSON.parse(widget.getAttribute("data-props")||"{}")
      const group=form.querySelector(".quick-group")
      const fields=spec.fields.map(f=>[f,form.elements.namedItem(f.key),form.querySelector('[data-quick-field="'+f.key+'"]')])
      function refresh(){
        for(const [f,input,container] of fields){
          const enabled=Object.entries(spec.when[f.key]||{}).every(([key,value])=>props[key]===value)
          container.hidden=!enabled
          if(f.type==="range"){
            container.querySelector("output").value=input.value+f.unit
            input.setAttribute("aria-valuetext",input.value+f.unit)
            input.disabled=!enabled
          }else for(const radio of input instanceof RadioNodeList?input:[input])radio.disabled=!enabled
        }
      }
      for(const [f,input] of fields){
        input.value=props[f.key]??f.default
        props[f.key]=f.type==="range"?input.valueAsNumber:input.value
      }
      form.addEventListener("submit",e=>e.preventDefault())
      form.addEventListener("input",e=>{
        const field=fields.find(([f])=>f.key===e.target.name)
        if(!field||e.target.disabled)return
        const [f,input]=field
        props={...props,[f.key]:f.type==="range"?input.valueAsNumber:input.value}
        widget.setAttribute("data-props",JSON.stringify(props))
        if(f.remount)widget.replay?.()
        refresh()
      })
      const replay=form.querySelector("[data-quick-replay]")
      if(replay){
        if(typeof widget.replay!=="function")throw Error("Gallery replay is unavailable")
        replay.addEventListener("click",()=>widget.replay())
      }
      refresh()
      group.disabled=false
    }
    async function mount(stage){
      if(stage.dataset.loaded)return
      stage.dataset.loaded="pending"
      try{
        await asset(stage.dataset.css,"css")
        await asset(stage.dataset.js,"js")
        mountQuick(stage)
        stage.dataset.loaded="true"
        stage.querySelector(".demo-loading")?.remove()
      }catch{
        stage.dataset.loaded="error"
        stage.querySelector(".demo-loading").textContent="演示加载失败，请打开组件详情。"
      }finally{stage.setAttribute("aria-busy","false")}
    }
    const stages=[...gallery.querySelectorAll(".gallery-demo")]
    const observer="IntersectionObserver" in window?new IntersectionObserver(entries=>{
      entries.forEach(entry=>{if(entry.isIntersecting){observer.unobserve(entry.target);mount(entry.target)}})
    },{rootMargin:"600px 0px"}):null
    function choose(track,category,scroll=false){
      tracks.forEach(t=>t.setAttribute("aria-pressed",String(t===track)))
      const type=track.dataset.track
      const group=category.dataset.category
      const counts=new Map()
      let total=0
      for(const row of rows){
        const matches=!type||row.dataset.track===type
        const id=row.dataset.group
        row.hidden=!matches||(group!==""&&id!==group)
        if(matches){
          total++
          counts.set(id,(counts.get(id)||0)+1)
        }
      }
      for(const tab of categories){
        tab.setAttribute("aria-pressed",String(tab===category))
        const id=tab.dataset.category
        const count=id?(counts.get(id)||0):total
        tab.querySelector("small").textContent=count
        tab.hidden=id!==""&&!count&&tab!==category
      }
      for(const link of collections){
        const url=new URL(link.href)
        if(type)url.searchParams.set("track",type);else url.searchParams.delete("track")
        link.href=url.href
      }
      empty.hidden=rows.some(row=>!row.hidden)
      if(scroll){
        const u=new URL(location.href)
        if(type)u.searchParams.set("track",type);else u.searchParams.delete("track")
        if(group)u.searchParams.set("category",group);else u.searchParams.delete("category")
        if(u.hash.startsWith("#work-"))u.hash=""
        try{history.replaceState(null,"",u)}catch{}
        if(gallery.getBoundingClientRect().top<document.querySelector(".library-bar").offsetHeight)
          gallery.scrollIntoView({block:"start",behavior:"auto"})
      }
      // Register only visible cards; filtered-out components remain untouched.
      stages.forEach(stage=>{
        if(stage.closest(".gallery-item").hidden){observer?.unobserve(stage);return}
        if(!stage.dataset.loaded){if(observer)observer.observe(stage);else mount(stage)}
      })
    }
    const params=new URLSearchParams(location.search)
    let activeTrack=tracks.find(t=>t.dataset.track===params.get("track"))||tracks[0]
    const initialCategory=categories.find(t=>t.dataset.category===params.get("category"))||categories[0]
    choose(activeTrack,initialCategory)
    if(initialCategory!==categories[0]){
      const strip=initialCategory.parentElement
      strip.scrollLeft=initialCategory.offsetLeft-strip.offsetLeft-(strip.clientWidth-initialCategory.offsetWidth)/2
    }
    // A top-level tab always opens its full collection, including after a narrow filter.
    tracks.forEach(tab=>tab.addEventListener("click",()=>{
      activeTrack=tab
      choose(tab,categories[0],true)
      categories[0].parentElement.scrollLeft=0
    }))
    categories.forEach(tab=>tab.addEventListener("click",()=>choose(activeTrack,tab,true)))
  }
  const codeButtons=[...document.querySelectorAll("[data-code]")]
  const panels=[...document.querySelectorAll("[data-code-panel]")]
  codeButtons.forEach(b=>b.addEventListener("click",()=>{
    codeButtons.forEach(t=>t.setAttribute("aria-pressed",String(t===b)))
    panels.forEach(p=>p.hidden=p.dataset.codePanel!==b.dataset.code)
  }))
  const copy=document.getElementById("copy")
  const copyLabel=copy?.querySelector("span")
  if(copy)copy.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(panels.find(p=>!p.hidden).textContent);copyLabel.textContent="已复制"}
    catch{
      const selection=window.getSelection()
      const range=document.createRange()
      range.selectNodeContents(panels.find(p=>!p.hidden))
      selection?.removeAllRanges()
      selection?.addRange(range)
      copyLabel.textContent="请手动复制"
    }
    setTimeout(()=>copyLabel.textContent="复制代码",1500)
  })
  const lab=document.querySelector("[data-tuning]")
  if(lab)window.addEventListener("DOMContentLoaded",()=>{
    const spec=JSON.parse(lab.dataset.tuning)
    const mount=document.getElementById("demo")
    const fields=lab.querySelector(".tune-fields")
    const code=key=>panels.find(p=>p.dataset.codePanel===key)
    const widget=mount.querySelector(spec.tag)
    const byId=id=>document.getElementById(id)
    const controls=spec.fields.map(f=>{
      const input=fields.elements.namedItem(f.key)
      const container=input.parentElement
      return [f,input,container?.querySelector('input[type="number"]'),container?.querySelector("[data-length]")]
    })
    const encode=s=>s.replaceAll("&","&amp;").replaceAll("'","&#39;").replaceAll("<","&lt;").replaceAll(">","&gt;")
    const jsx=value=>JSON.stringify(value).replaceAll("<","\\u003c").replaceAll(">","\\u003e").replaceAll("&","\\u0026")
    const base=location.protocol==="file:"?"./":new URL(".",location.href).href
    let current={}, frame=0
    function render(replay=false){
      cancelAnimationFrame(frame)
      frame=0
      const previous=current
      current={}
      for(const [f,input,number,length] of controls){
        if(length)length.textContent=input.value.length
        current[f.key]=f.type==="range"?input.valueAsNumber:input.value
        if(f.type==="range"){
          const label=input.value+" "+f.unit
          if(number.valueAsNumber!==input.valueAsNumber)number.value=input.value
          input.style.setProperty("--progress",100*(input.valueAsNumber-f.min)/(f.max-f.min)+"%")
          input.setAttribute("aria-valuetext",label)
        }
      }
      for(const b of lab.querySelectorAll("[data-preset]")){
        const matches=Object.entries(spec.presets[b.dataset.preset]).every(([k,v])=>v===current[k])
        b.setAttribute("aria-pressed",matches)
      }
      const json=JSON.stringify(current)
      const changed=json!==JSON.stringify(previous)
      const restart=replay || spec.fields.some(f=>f.remount && Object.hasOwn(previous,f.key) && previous[f.key]!==current[f.key])
      if(widget){
        if(changed)widget.setAttribute("data-props",json)
        if(restart)widget.replay?.()
      }else if(changed || restart){
        mount.dispatchEvent(Object.assign(new CustomEvent("md-preview",{detail:current}),{replay:restart}))
      }
      const attributes=Object.entries(current).map(([key,v])=>`  ${key}={${jsx(v)}}`).join("\n")
      const react=`import { ${spec.component} } from "./${spec.component}"\n\nexport default function Example() {\n  return (\n    <${spec.component}\n${attributes.replace(/^/gm,"    ")}\n    />\n  )\n}`
      // Keep portable demo scripts safe even when inline.
      const html=`<link rel="stylesheet" href="${base}embed.css">\n<script defer src="${base}embed.js"><\/script>\n<${spec.tag} data-props='${encode(json)}'></${spec.tag}>`
      // Some components also need host data, children or a callback.
      code("react").textContent=spec.reactExample
        ? spec.reactExample.replace(/^const settings = .+ as const$/m,()=> "const settings = "+jsx(current)+" as const")
        : react
      code("html").textContent=html
    }
    // A copy/share action in the same frame must see the latest input.
    function flush(){if(frame)render()}
    copy?.addEventListener("click",flush,true)
    function apply(values,replay=false){
      for(const [f,input] of controls){
        const v=values?.[f.key]
        const valid=f.type==="text"?typeof v==="string"&&v.length<=f.max:
          f.type==="select"?typeof v==="string"&&Object.hasOwn(f.options,v):Number.isFinite(v)
        input.value=valid?v:f.default
      }
      render(replay)
    }
    const readLink=()=>{
      if(!location.hash.startsWith("#config=")&&Object.keys(current).length) return
      let values
      try{values=JSON.parse(new URLSearchParams(location.hash.slice(1)).get("config"))}catch{}
      apply(values)
    }
    readLink()
    window.addEventListener("hashchange",readLink)
    function openSource(){
      codeButtons.find(b=>b.dataset.code==="file0")?.click()
      byId("usage").scrollIntoView()
    }
    if(location.hash==="#source")openSource()
    window.addEventListener("hashchange",()=>{if(location.hash==="#source")openSource()})
    document.querySelector('.hero-copy a[href="#source"]').onclick=e=>{
      e.preventDefault()
      openSource()
    }
    document.querySelector('.hero-copy a[href="#usage"]').addEventListener("click",()=>{
      codeButtons.find(b=>b.dataset.code===(widget?"html":"react"))?.click()
    })
    fields.addEventListener("submit",e=>e.preventDefault())
    for(const [,input,number] of controls){
      if(!number)continue
      // Let the native slider clamp and snap a typed value on commit.
      number.addEventListener("input",()=>{
        if(!number.value||!number.validity.valid)return
        input.value=number.value
        render()
      })
      number.addEventListener("change",()=>{
        const previous=input.value
        if(Number.isFinite(number.valueAsNumber))input.value=number.value
        number.value=input.value
        if(input.value!==previous)render()
      })
      number.addEventListener("keydown",event=>{
        if(event.key==="Escape")number.value=input.value
        if(event.key==="Enter"||event.key==="Escape"){
          event.preventDefault()
          number.blur()
        }
      })
    }
    fields.addEventListener("input",e=>{
      if(e.isComposing||e.target.type==="number")return
      if(e.target.type==="range"){
        // Mirror the native slider immediately, even before the next paint.
        const number=e.target.parentElement.querySelector('input[type="number"]')
        if(number)number.value=e.target.value
        frame ||= requestAnimationFrame(()=>render())
      }else render()
    })
    fields.addEventListener("compositionend",()=>render())
    byId("lab-replay").onclick=()=>render(true)
    byId("lab-reset").onclick=()=>{
      if(location.hash.startsWith("#config="))try{history.replaceState(null,"",location.href.split("#")[0])}catch{}
      apply({},true)
    }
    for(const b of lab.querySelectorAll("[data-preset]"))b.onclick=()=>{
      flush()
      apply({...current,...spec.presets[b.dataset.preset]})
    }
    byId("preview-width").onchange=e=>{
      mount.style.width=e.target.value
      if(spec.replayOnResize)render(true)
    }
    const share=()=>{
      flush()
      const url=new URL(location.href)
      url.hash=new URLSearchParams({config:JSON.stringify(current)}).toString()
      return url.href
    }
    async function copyText(button,value){
      const status=button.querySelector("[aria-live]")||button
      const label=status.textContent
      try{
        await navigator.clipboard.writeText(value)
        button.disabled=true
        status.textContent="已复制"
        setTimeout(()=>{status.textContent=label;button.disabled=false},1300)
      }catch{
        const dialog=byId("lab-fallback")
        const text=dialog.querySelector("textarea")
        text.value=value;dialog.showModal();text.select()
      }
    }
    byId("lab-share").onclick=e=>copyText(e.currentTarget,share())
    byId("lab-ai").onclick=e=>copyText(e.currentTarget,[
      "请在我的页面接入 Motion Daily 的 "+spec.component+"，沿用宿主布局与字体，保留减少动态效果支持。",
      "效果和配置见 "+share(),spec.dependencies,
      code("react").textContent,
      ...spec.files.slice(0,2).map((name,i)=>name+"\n"+code("file"+i).textContent)
    ].join("\n\n"))
  })
  const input=document.querySelector("[data-component-title]")
  if(input)input.addEventListener("input",()=>document.querySelector("md-crest").setAttribute("label",input.value))
})()
