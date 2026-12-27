const {launch}=require("../../tests/browser.cjs")
const {build}=require("esbuild")
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path")
const {pathToFileURL}=require("node:url")
const options=[{"id":"paper","name":"砂岩","background":"#E9DFCB","foreground":"#302F29","accent":"#BB5638"},{"id":"iris","name":"鸢尾","background":"#E9E5FC","foreground":"#29234C","accent":"#7159CE"},{"id":"pine","name":"松柏","background":"#25463B","foreground":"#F2F5D7","accent":"#BDE277"},{"id":"oxide","name":"陶釉","background":"#402C37","foreground":"#FBE7D9","accent":"#F99773"}]
const other=[{id:"linen",name:"麻布",background:"#F3EFE1",foreground:"#493D2C",accent:"#B06E35"},{id:"night",name:"夜幕",background:"#253341",foreground:"#F0F3FA",accent:"#80D1E5"}]
const out=path.resolve("node_modules/.review/palette-proof"),dist=path.resolve("dist/trials/palette-proof")
fs.mkdirSync(out,{recursive:true})
const state=async r=>[await r.getAttribute("data-value"),await r.getAttribute("data-preview")]
const wait=(p,ms)=>p.waitForTimeout(ms), chip=(r,id)=>r.locator('.pp-option[data-id="'+id+'"]')
const actions=r=>({cancel:r.getByRole("button",{name:"放弃试用"}),apply:r.getByRole("button",{name:"应用配色"})})
async function readState(r,a,b){await r.waitFor();assert.deepEqual(await state(r),[a,b])}
async function sample(r){return r.evaluate(el=>{const total=el.querySelector(".pp-proof").getBoundingClientRect().width,a=el.querySelector(".pp-current").getBoundingClientRect().width,b=el.querySelector(".pp-candidate").getBoundingClientRect().width;return {total,a,b}})}
async function main(){
 const browser=await launch()
 try{
  const fixture=await build({stdin:{contents:`import {useState} from "react";import {createRoot} from "react-dom/client";import {PaletteProof} from "./trials/palette-proof/PaletteProof";const initial=${JSON.stringify(options)},two=${JSON.stringify(other)};function App(){const [value,setValue]=useState("paper"),[draft,setDraft]=useState(null),[list,setList]=useState(initial),[disabled,setDisabled]=useState(false),[mounted,setMounted]=useState(true);window.external=setValue;window.options=setList;window.disable=setDisabled;window.unmount=()=>setMounted(false);const effective=list.find(x=>x.id===(draft??value))||list[0];return <><main>{mounted&&<PaletteProof options={list} value={value} disabled={disabled} onPreviewChange={id=>{window.events.push(["preview",id]);setDraft(id)}} onChange={id=>{window.events.push(["commit",id]);if(!window.reject)setValue(id)}}/>}</main><article id="host" data-effective={effective?.id??""} style={{background:effective?.background,color:effective?.foreground}}><h2>Editorial theme preview</h2><p>The same theme colors apply to real content.</p><button style={{background:effective?.accent,color:effective?.foreground}}>Sample CTA</button></article><aside><h2>Compact settings</h2><PaletteProof options={two} defaultValue="linen" style={{"--pp-shell":"#202723","--pp-text":"#f9eece","--pp-border":"#536153","--pp-action":"#bdde95","--pp-action-text":"#18291a"}}/></aside></>};createRoot(document.getElementById("app")).render(<App/>);`,loader:"tsx",resolveDir:process.cwd()},bundle:true,jsx:"automatic",write:false,format:"iife",outfile:path.join(out,"fixture.js")})
  const js=fixture.outputFiles.find(x=>x.path.endsWith(".js")).text,css=fixture.outputFiles.find(x=>x.path.endsWith(".css")).text
  for(const format of ["React","HTML"])for(const [w,theme] of [[1440,"light"],[390,"dark"],[390,"light"],[1440,"dark"]]){
   const context=await browser.newContext({viewport:{width:w,height:930},hasTouch:w===390,isMobile:false})
   const p=await context.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message))
   await p.setContent('<style>body{margin:12px;background:'+(theme==="dark"?"#111618":"#e9e8df")+';color:'+(theme==="dark"?"#f8f6ee":"#252925")+';font:14px system-ui}main{max-width:560px;margin:auto}article{max-width:540px;margin:20px auto;padding:18px;border-radius:12px;box-sizing:border-box}article button{border:0;border-radius:4px;padding:8px}aside{width:240px;max-width:100%;margin:20px auto}</style><div id="app"></div>')
   await p.evaluate(()=>{window.events=[];window.reject=false})
   if(format==="React"){await p.addStyleTag({content:css});await p.addScriptTag({content:js})}
   else{
     await p.evaluate(({options,other})=>{
       const app=document.querySelector("#app");app.innerHTML='<main><md-palette-proof></md-palette-proof></main><article id="host"><h2>Editorial theme preview</h2><p>The same theme colors apply to real content.</p><button>Sample CTA</button></article><aside><h2>Compact settings</h2><md-palette-proof style="--pp-shell:#202723;--pp-text:#f9eece;--pp-border:#536153;--pp-action:#bdde95;--pp-action-text:#18291a"></md-palette-proof></aside>'
       const el=app.querySelector("main md-palette-proof"),side=app.querySelector("aside md-palette-proof")
       el.setAttribute("data-props",JSON.stringify({options,value:"paper"}));side.setAttribute("data-props",JSON.stringify({options:other,defaultValue:"linen"}))
       window.setup=()=>{let val="paper",draft=null,list=options
        const update=()=>{const a=list.find(x=>x.id===(draft??val))||list[0],h=document.querySelector("#host");h.dataset.effective=a?.id??"";h.style.background=a?.background??"";h.style.color=a?.foreground??"";h.querySelector("button").style.background=a?.accent??""}
        const props=next=>el.setProps({...el.props,...next},false)
        window.external=id=>{val=id;props({value:id});update()};window.options=arr=>{list=arr;props({options:arr});update()};window.disable=disabled=>props({disabled});window.unmount=()=>el.remove()
        el.addEventListener("palette-proof-preview",e=>{draft=e.detail.value;window.events.push(["preview",draft]);update()})
        el.addEventListener("palette-proof-change",e=>{const id=e.detail.value;window.events.push(["commit",id]);if(!window.reject){val=id;props({value:id})}update()})
        update()}
     },{options,other})
     await p.addStyleTag({path:path.join(dist,"embed.css")});await p.addScriptTag({path:path.join(dist,"embed.js")});await p.evaluate(()=>window.setup())
   }
   const r=p.locator("main .pp-root"),side=p.locator("aside .pp-root"),host=p.locator("#host");await readState(r,"paper","");await readState(side,"linen","")
   const act=actions(r),click=async e=>w===390?e.tap():e.click()
   await p.screenshot({path:path.join(out,format+"-"+w+"-"+theme+"-idle.png")})
   await click(chip(r,"iris"));await readState(r,"paper","iris");assert.equal(await host.getAttribute("data-effective"),"iris")
   const start=await sample(r);await wait(p,50);const middle=await sample(r)
   // Native CSS grid transition: before completion, the second panel is visible and still expanding.
   assert(middle.b>start.b&&middle.b<middle.total*.65)
   await click(chip(r,"pine"));await click(chip(r,"oxide"));await click(chip(r,"iris"));await readState(r,"paper","iris")
   assert.equal(await host.getAttribute("data-effective"),"iris")
   assert.equal(await r.locator(".pp-candidate .pp-specimen").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(233, 229, 252)")
   await wait(p,360);const settled=await sample(r);assert(Math.abs(settled.b/settled.total-.61)<.04)
   await p.screenshot({path:path.join(out,format+"-"+w+"-"+theme+"-trial.png")})
   assert.deepEqual(await p.evaluate(()=>window.events),[["preview","iris"],["preview","pine"],["preview","oxide"],["preview","iris"]])
   // Cancel does not produce a commit; deliberate ordinary focus outside remains a usable preview.
   await host.getByRole("button").click();await readState(r,"paper","iris")
   await click(act.cancel);await readState(r,"paper","");assert.equal(await host.getAttribute("data-effective"),"paper")
   await wait(p,360);assert((await sample(r)).b<1)
   assert.equal(await r.locator(".pp-candidate .pp-proof-label").evaluate(el=>getComputedStyle(el).visibility),"hidden")
   // Apply during opening, then double attempt. Exactly one formal request.
   await click(chip(r,"pine"));await click(act.apply);await readState(r,"pine","");assert.equal(await host.getAttribute("data-effective"),"pine");assert(await act.apply.isDisabled())
   await act.apply.dispatchEvent("click")
   assert.deepEqual(await p.evaluate(()=>window.events.filter(x=>x[0]==="commit")),[["commit","pine"]])
   // Rejected controlled commit cannot fake a successful selected state.
   await p.evaluate(()=>window.reject=true);await click(chip(r,"oxide"));await click(act.apply);await readState(r,"pine","");assert.equal(await host.getAttribute("data-effective"),"pine")
   await p.evaluate(()=>window.reject=false)
   // Same-task multiple candidates, then back to current; no stale post-animation callbacks.
   await r.evaluate(el=>{for(const id of ["paper","iris","oxide","pine"])el.querySelector('[data-id="'+id+'"]').click()})
   await wait(p,410);await readState(r,"pine","");assert.equal(await host.getAttribute("data-effective"),"pine")
   // External value update, disabled, and blur cancel the draft, no additional commits.
   await click(chip(r,"iris"));await p.evaluate(()=>window.external("paper"));await wait(p,50);await readState(r,"paper","");assert.equal(await host.getAttribute("data-effective"),"paper")
   await click(chip(r,"oxide"));await p.evaluate(()=>window.disable(true));await wait(p,60);await readState(r,"paper","");assert(await act.apply.isDisabled());assert(await chip(r,"iris").isDisabled())
   await p.evaluate(()=>window.disable(false));await wait(p,60)
   await chip(r,"paper").focus();await p.keyboard.press("ArrowRight");await readState(r,"paper","iris")
   await p.keyboard.press("ArrowRight");await readState(r,"paper","pine");await p.keyboard.press("Escape");await readState(r,"paper","");assert.equal(await host.getAttribute("data-effective"),"paper")
   // Motion reduction during opening restores final geometry without changing chosen state.
   await click(chip(r,"oxide"));await p.emulateMedia({reducedMotion:"reduce"});await wait(p,60);await readState(r,"paper","oxide");assert(Math.abs((await sample(r)).b/(await sample(r)).total-.61)<.04)
   await p.evaluate(()=>window.dispatchEvent(new Event("blur")));await readState(r,"paper","");await wait(p,40);assert((await sample(r)).b<1);await p.emulateMedia({reducedMotion:"no-preference"})
   // Changing data invalidates a draft; duplicate and invalid data are filtered, no commit.
   await click(chip(r,"iris"));await p.evaluate(o=>window.options(o.filter(x=>x.id!=="iris")),options);await wait(p,60);await readState(r,"paper","")
   await p.evaluate(o=>window.options(o.map((x,i)=>({...x,name:i===0?"非常长的中文配色名称 Long English theme title":x.name}))),options);await wait(p,40)
   await click(chip(r,"pine"));await p.locator("main").evaluate(e=>e.style.width="240px");await wait(p,370);assert(await r.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await readState(r,"paper","pine")
   await click(act.cancel);await readState(r,"paper","")
   assert(await side.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await click(chip(side,"night"));await readState(side,"linen","night");await readState(r,"paper","")
   // Remove first while both are exploring; it must clear public preview and leave second alone.
   await click(chip(r,"oxide"));await p.evaluate(()=>window.unmount());await wait(p,70);assert.equal(await r.count(),0);assert.equal(await host.getAttribute("data-effective"),"paper")
   await readState(side,"linen","night");await click(actions(side).apply);await readState(side,"night","");assert.equal(await side.evaluate(e=>getComputedStyle(e).backgroundColor),"rgb(32, 39, 35)")
   assert.deepEqual(await p.evaluate(()=>window.events.filter(x=>x[0]==="commit")),[["commit","pine"],["commit","oxide"]])
   assert.deepEqual(errors,[]);console.log("PASS independent",format,w,theme)
   await context.close()
  }
  for(const page of ["index.html","demo.html"])for(const w of [1440,390])for(const theme of ["light","dark"]){
   const p=await browser.newPage({viewport:{width:w,height:950}}),errors=[];p.on("pageerror",e=>errors.push(e.message))
   await p.goto(pathToFileURL(path.join(dist,page)).href);await p.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("motion-daily-theme",t)},theme)
   const r=p.locator("#demo .pp-root");await readState(r,"paper","");await p.screenshot({path:path.join(out,"site-"+page+"-"+w+"-"+theme+"-idle.png")})
   await chip(r,"iris").click();await chip(r,"pine").click();await readState(r,"paper","pine");await wait(p,370)
   await p.screenshot({path:path.join(out,"site-"+page+"-"+w+"-"+theme+"-trial.png")})
   await actions(r).cancel.click();await readState(r,"paper","");await chip(r,"oxide").click();await actions(r).apply.click();await readState(r,"oxide","")
   assert(await actions(r).apply.isDisabled());assert.deepEqual(errors,[]);console.log("PASS built",page,w,theme);await p.close()
  }
  // Verify actual displayed integration snippets, not handwritten alternatives.
  const p=await browser.newPage();await p.goto(pathToFileURL(path.join(dist,"index.html")).href)
  const react=await p.locator('pre[data-code-panel="react"]').textContent(),html=await p.locator('pre[data-code-panel="html"]').textContent()
  assert(!html.includes("github.io"));const copy=path.join(out,"copy.html");fs.writeFileSync(copy,'<!doctype html><base href="'+pathToFileURL(dist).href+'/">'+html)
  await p.goto(pathToFileURL(copy).href);let r=p.locator(".pp-root");await readState(r,"paper","");await chip(r,"iris").click();await actions(r).apply.click();await readState(r,"iris","")
  const code=await build({stdin:{contents:'import {createRoot} from "react-dom/client";import {PaletteProof} from "./trials/palette-proof/PaletteProof";createRoot(document.querySelector("#app")).render('+react+')',loader:"tsx",resolveDir:process.cwd()},bundle:true,write:false,jsx:"automatic",format:"iife",outfile:path.join(out,"copy.js")})
  await p.goto("about:blank");await p.setContent('<div id="app"></div>');await p.addStyleTag({content:code.outputFiles.find(x=>x.path.endsWith(".css")).text});await p.addScriptTag({content:code.outputFiles.find(x=>x.path.endsWith(".js")).text});r=p.locator(".pp-root");await readState(r,"paper","");await chip(r,"pine").click();await actions(r).apply.click();await readState(r,"pine","");console.log("PASS displayed React and HTML snippets")
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
