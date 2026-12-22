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
  const tabs=[...document.querySelectorAll(".category-tab")]
  const rows=[...document.querySelectorAll(".archive-item")]
  const empty=document.getElementById("archive-empty")
  const count=document.getElementById("archive-count")
  const label=document.getElementById("archive-label")
  const archive=document.getElementById("archive")
  function choose(tab,scroll=false){
    tabs.forEach(t=>t.setAttribute("aria-pressed",String(t===tab)))
    const group=tab.dataset.category
    rows.forEach(a=>a.hidden=!!group&&a.dataset.group!==group)
    const visible=rows.filter(a=>!a.hidden).length
    empty.hidden=visible>0
    count.textContent=visible
    label.textContent=tab.querySelector("span").textContent
    if(scroll)archive.scrollIntoView({block:"start",behavior:"auto"})
  }
  tabs.forEach(tab=>tab.addEventListener("click",()=>choose(tab,true)))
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
