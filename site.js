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
    const tabs=[...document.querySelectorAll("button.category-tab")]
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
    function choose(tab,scroll=false){
      const group=tab.dataset.category
      tabs.forEach(t=>t.setAttribute("aria-pressed",String(t===tab)))
      rows.forEach(row=>row.hidden=!!group&&row.dataset.group!==group)
      empty.hidden=rows.some(row=>!row.hidden)
      if(scroll){
        const u=new URL(location.href)
        if(group)u.searchParams.set("category",group);else u.searchParams.delete("category")
        try{history.replaceState(null,"",u)}catch{}
        gallery.scrollIntoView({block:"start",behavior:"auto"})
      }
      // Register only visible cards; filtered-out components remain untouched.
      stages.forEach(stage=>{
        if(stage.closest(".gallery-item").hidden){observer?.unobserve(stage);return}
        if(!stage.dataset.loaded){if(observer)observer.observe(stage);else mount(stage)}
      })
    }
    const requested=new URLSearchParams(location.search).get("category")||""
    choose(tabs.find(tab=>tab.dataset.category===requested)||tabs[0])
    tabs.forEach(tab=>tab.addEventListener("click",()=>choose(tab,true)))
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
