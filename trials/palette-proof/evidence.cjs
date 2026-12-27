const {launch}=require("../../tests/browser.cjs")
const assert=require("node:assert/strict"),path=require("node:path")
const {pathToFileURL}=require("node:url")
const dir=path.resolve("dist/trials/palette-proof")
async function run(){
 const browser=await launch()
 try{
  for(const name of ["index.html","demo.html"]){
   const p=await browser.newPage({viewport:{width:1440,height:900}})
   await p.goto(pathToFileURL(path.join(dir,name)).href)
   const r=p.locator("#demo .pp-root");await r.waitFor()
   const trace=await r.evaluate(el=>new Promise(resolve=>{
    const actions=["iris","pine","cancel","oxide","iris","apply"],log=[]
    const palette={paper:"rgb(233, 223, 203)",iris:"rgb(233, 229, 252)",pine:"rgb(37, 70, 59)",oxide:"rgb(64, 44, 55)"}
    const start=performance.now(),frames=[],bad=[];let i=0,prior=null
    const root=el.querySelector(".pp-proof")
    function frame(now){
      const time=now-start
      // Observe the actual painted geometry, not only the final DOM value.
      const total=root.getBoundingClientRect().width,width=el.querySelector(".pp-candidate").getBoundingClientRect().width
      const fraction=width/total,value=el.dataset.value,draft=el.dataset.preview
      const current=el.querySelector(".pp-current .pp-specimen"),candidate=el.querySelector(".pp-candidate .pp-specimen")
      if(getComputedStyle(current).backgroundColor!==palette[value])bad.push("current colors")
      if(draft&&getComputedStyle(candidate).backgroundColor!==palette[draft])bad.push("candidate colors")
      if(!draft&&getComputedStyle(candidate.querySelector(".pp-proof-label")).visibility!=="hidden")bad.push("stale trial label")
      if(prior&&time>prior.time&&Math.abs(fraction-prior.fraction)>0.03+0.018*(time-prior.time))bad.push("jump")
      prior={time,fraction,value,draft};frames.push(prior)
      const ready=i===0||i===1&&draft==="iris"&&fraction>.025||i===2&&draft==="pine"&&fraction>.52||i===3&&draft===""&&value==="paper"||i===4&&draft==="oxide"||i===5&&draft==="iris"
      if(i<actions.length&&ready){
       const id=actions[i++];log.push({id,time,fraction,value,draft})
       el.querySelector(id==="cancel"?".pp-cancel":id==="apply"?".pp-apply":'[data-id="'+id+'"]').click()
      }
      if(time<3500&&(i<actions.length||value!=="iris"||draft||fraction>.001||time-log.at(-1).time<380))requestAnimationFrame(frame);else resolve({frames,bad,log,stable:root===el.querySelector(".pp-proof")})
    }
    requestAnimationFrame(frame)
   }))
   console.log("ACTIONS",name,JSON.stringify(trace.log));assert.deepEqual(trace.bad,[]);assert(trace.stable);assert(trace.frames.some(f=>f.draft==="pine"));assert(trace.frames.some(f=>f.draft==="oxide"));assert(trace.log.some(f=>f.id==="oxide"&&f.fraction>.01));assert.equal(trace.log.length,6)
   const last=trace.frames.at(-1);assert.equal(last.value,"iris");assert.equal(last.draft,"");assert(last.fraction<.001)
   assert(trace.frames.filter(f=>f.value!=="paper").every(f=>f.value==="iris"))
   console.log("PASS frame continuity",name,"frames",trace.frames.length,"max visible trial fraction",Math.max(...trace.frames.map(f=>f.fraction)).toFixed(3),"final",last.value)
   await p.close()
  }
  // External data and synthetic document visibility, via the actual HTML public element.
  const p=await browser.newPage();await p.goto(pathToFileURL(path.join(dir,"demo.html")).href)
  const r=p.locator("#demo .pp-root"),widget=p.locator("#demo md-palette-proof");await r.waitFor()
  await widget.evaluate(el=>{window.events=[];el.addEventListener("palette-proof-preview",e=>window.events.push(["preview",e.detail.value]));el.addEventListener("palette-proof-change",e=>window.events.push(["commit",e.detail.value]));window.saved=el.props})
  await r.locator('[data-id="pine"]').click();await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,value:true});document.dispatchEvent(new Event("visibilitychange"))});await p.waitForTimeout(50)
  assert.equal(await r.getAttribute("data-value"),"paper");assert.equal(await r.getAttribute("data-preview"),"");assert.deepEqual(await p.evaluate(()=>window.events),[["preview","pine"],["preview",null]])
  await widget.evaluate(el=>el.setProps({...window.saved,options:[]},false));await r.getByText("暂无候选配色").waitFor();assert.equal(await r.getAttribute("data-value"),"")
  await widget.evaluate(el=>el.setProps({...window.saved,options:[{id:"x",name:"first",background:"url(no)",foreground:"#111",accent:"#222"},{id:"x",name:"duplicate",background:"#000",foreground:"#fff",accent:"#f00"}]},false));await r.locator('[data-id="x"]').waitFor();assert.equal(await r.locator(".pp-option").count(),1);assert.equal(await r.getAttribute("data-value"),"x")
  assert.equal(await r.locator(".pp-current .pp-specimen").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(238, 233, 219)")
  assert.equal(await p.evaluate(()=>window.events.filter(x=>x[0]==="commit").length),0)
  console.log("PASS empty, invalid duplicate, synthetic hidden")
  await p.close()
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
