(() => {
  const root=document.documentElement
  const toggle=document.getElementById("theme-toggle")
  const themeText=document.getElementById("theme-text")
  const themeIcon=document.getElementById("theme-icon")
  const applyTheme=(theme,save=false)=>{
    root.dataset.theme=theme
    const dark=theme==="dark"
    toggle.setAttribute("aria-pressed",String(dark))
    themeText.textContent=dark?"浅色模式":"暗黑模式"
    themeIcon.textContent=dark?"☀":"☾"
    if(save)try{localStorage.setItem("motion-daily-theme",theme)}catch{}
  }
  applyTheme(root.dataset.theme==="dark"?"dark":"light")
  toggle.addEventListener("click",()=>applyTheme(root.dataset.theme==="dark"?"light":"dark",true))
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
    async function mount(stage){
      if(stage.dataset.loaded)return
      stage.dataset.loaded="pending"
      try{
        await asset(stage.dataset.css,"css")
        await asset(stage.dataset.js,"js")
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
  if(copy)copy.addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(panels.find(p=>!p.hidden).textContent);copy.textContent="已复制"}
    catch{copy.textContent="请手动复制"}
    setTimeout(()=>copy.textContent="复制代码",1500)
  })
  const input=document.querySelector("[data-component-title]")
  if(input)input.addEventListener("input",()=>document.querySelector("md-crest").setAttribute("label",input.value))
})()
