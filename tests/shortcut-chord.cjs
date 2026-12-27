const {chromium}=require("playwright")
const {build}=require("esbuild")
const assert=require("node:assert/strict")
const fs=require("node:fs"),path=require("node:path")
const dir=path.resolve("node_modules/.review/shortcut-chord")
fs.mkdirSync(dir,{recursive:true})
const src=path.resolve("trials/shortcut-chord")
const base={bundle:true,jsx:"automatic",write:false,format:"iife"}
async function bundle(format){
 const entry=format==="React"?{stdin:{contents:`import React,{useState} from "react";import {createRoot} from "react-dom/client";import {ShortcutChord} from "./trials/shortcut-chord/ShortcutChord";function Host(){const [v,set]=useState({mods:["Ctrl","Shift"],key:"K"});const [b,setB]=useState({mods:["Alt"],key:"P"});const [opts,setOpts]=useState({});const [mounted,setMounted]=useState(true);window.setShortcut=set;window.setOptions=setOpts;window.setMounted=setMounted;return <><div className="settings"><label>搜索命令</label>{mounted&&<ShortcutChord value={v} onChange={x=>{window.events.push(["settings",x]);set(x)}} {...opts}/> }</div><aside><h2>导出设置</h2><ShortcutChord value={b} accent="blue" onChange={x=>{window.events.push(["aside",x]);setB(x)}}/></aside></>};createRoot(document.getElementById("app")).render(<Host/>);`,loader:"tsx",resolveDir:process.cwd()}}:{entryPoints:[path.join(src,"embed.tsx")]}
 const r=await build({...base,...entry,outfile:path.join(dir,format+".js")})
 return {js:r.outputFiles.find(f=>f.path.endsWith(".js")).text,css:r.outputFiles.find(f=>f.path.endsWith(".css")).text}
}
const html=`<div class="settings"><label>搜索命令</label><md-shortcut-chord data-props='{"value":{"mods":["Ctrl","Shift"],"key":"K"}}'></md-shortcut-chord></div><aside><h2>导出设置</h2><md-shortcut-chord data-props='{"value":{"mods":["Alt"],"key":"P"},"accent":"blue"}'></md-shortcut-chord></aside>`
const shell=theme=>`<!doctype html><html data-theme="${theme}"><meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:24px;font:14px system-ui;background:${theme==="dark"?"#151618":"#fcfbf7"};color:${theme==="dark"?"#eee":"#222"}}.settings{display:grid;grid-template-columns:100px minmax(0,400px);align-items:start;gap:10px;max-width:560px}.settings label{padding-top:15px}aside{margin-top:28px;width:240px;max-width:100%;border:1px solid #8885;padding:10px;box-sizing:border-box}h2{font-size:15px;margin:0 0 12px}@media(max-width:500px){.settings{display:block}.settings label{display:block;padding:0 0 10px}}</style><div id="app"></div><button id="away" style="margin-top:30px">其他设置</button></html>`
const val=async w=>w.getAttribute("data-value")
const state=async(w,b)=>{for(let i=0;i<20;i++){if(await w.getAttribute("data-editing")===String(b))return;await new Promise(r=>setTimeout(r,30))}assert.equal(await w.getAttribute("data-editing"),String(b))}
async function testWidget(page,w,other,touch,shot){
 const tap=async el=>touch?el.tap():el.click()
 const input=w.locator(".sc-trigger")
 assert.equal(await val(w),"Ctrl + Shift + K")
 await tap(input);await state(w,true)
 assert.equal(await w.getByRole("button",{name:"保存快捷键"}).isEnabled(),false)
 await shot("record")
 if(touch){
   await tap(w.getByRole("button",{name:"Alt",exact:true}))
   await w.getByRole("combobox",{name:"主按键"}).selectOption("B")
 }else{
   await page.keyboard.down("Control");await page.keyboard.down("Alt");await page.keyboard.down("B")
   assert.deepEqual(await w.locator(".sc-key[data-held=true]").allTextContents(),["Ctrl","Alt","B"])
   await shot("held")
   await page.keyboard.up("B");await page.keyboard.up("Alt");await page.keyboard.up("Control")
   for(const k of ["Enter","Backspace","Home","PageDown","Slash"]){await page.keyboard.down(k);assert.equal(await w.locator(".sc-key[data-held=true]").count(),1);await page.keyboard.up(k);assert.equal(await w.locator(".sc-key[data-held=true]").count(),0)}
   await page.keyboard.press("Pause");assert.equal(await w.getByRole("button",{name:"保存快捷键"}).isEnabled(),false);assert(await w.getByRole("status").first().isVisible());await page.keyboard.press("Control+Alt+B");assert.equal(await w.getByRole("button",{name:"保存快捷键"}).isEnabled(),true);await page.keyboard.press("Shift");assert.equal(await w.getByRole("button",{name:"保存快捷键"}).isEnabled(),false);await page.keyboard.press("F2");assert.equal(await w.getByRole("button",{name:"保存快捷键"}).isEnabled(),true);assert.deepEqual(await w.locator(".sc-key").allTextContents(),["F2"]);await page.keyboard.press("Insert");assert.deepEqual(await w.locator(".sc-key").allTextContents(),["Insert"]);await page.keyboard.press("Control+Alt+B")
 }
 await tap(w.getByRole("button",{name:"保存快捷键"}));await state(w,false)
 assert.equal(await val(w),touch?"Alt + B":"Ctrl + Alt + B")
 assert.equal(await val(other),"Alt + P")
 await shot("saved")
 await tap(input);await w.getByRole("combobox",{name:"主按键"}).selectOption("Left")
 if(touch)await tap(w.getByRole("button",{name:"取消"}))
 else await page.keyboard.press("Escape")
 await state(w,false)
 assert.equal(await val(w),touch?"Alt + B":"Ctrl + Alt + B")
 await tap(input);await tap(page.locator("#away"));await state(w,false)
 await tap(w.getByRole("button",{name:"清除快捷键"}));assert.equal(await val(w),"未设置")
 await tap(input);await tap(w.getByRole("button",{name:"Ctrl",exact:true}))
 await tap(w.getByRole("button",{name:"Alt",exact:true}))
 await tap(w.getByRole("button",{name:"Shift",exact:true}))
 await tap(w.getByRole("button",{name:"Meta",exact:true}))
 await w.getByRole("combobox",{name:"主按键"}).selectOption("Backspace")
 await tap(w.getByRole("button",{name:"保存快捷键"}))
 assert.equal(await val(w),"Ctrl + Alt + Shift + Meta + Backspace")
 assert(await w.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await shot("full-chord")
 // same steps with separate instance at width 240px, no dependency on host layout
 await tap(other.locator(".sc-trigger"));await tap(other.getByRole("button",{name:"Shift",exact:true}));await other.getByRole("combobox").selectOption("Q");await tap(other.getByRole("button",{name:"保存快捷键"}))
 assert.equal(await val(other),"Shift + Q");assert.equal(await val(w),"Ctrl + Alt + Shift + Meta + Backspace")
 assert(await other.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
}
async function remoteStates(page,w,other,touch,shot){
 const tap=el=>touch?el.tap():el.click(),input=w.locator(".sc-trigger")
 // Actual controlled change terminates draft, same semantic value does not.
 await tap(input);await page.keyboard.press("Control+R");assert(await w.getByRole("button",{name:"保存快捷键"}).isEnabled())
 await page.evaluate(()=>window.setShortcut({mods:["Meta","Shift","Alt","Ctrl"],key:"Backspace"}));await state(w,true)
 await page.evaluate(()=>window.setShortcut({mods:["Alt"],key:"F2"}));await state(w,false);assert.equal(await val(w),"Alt + F2")
 // Record via physical layout, then use the keyboard-only confirmation path.
 await input.focus();await page.keyboard.press("Enter");await state(w,true)
 await input.evaluate(el=>el.dispatchEvent(new KeyboardEvent("keydown",{key:"q",code:"KeyA",bubbles:true,cancelable:true})))
 assert.deepEqual(await w.locator(".sc-key").allTextContents(),["Q"])
 await input.evaluate(el=>el.dispatchEvent(new KeyboardEvent("keyup",{key:"q",code:"KeyA",bubbles:true,cancelable:true})))
 assert.equal(await w.locator(".sc-key[data-held=true]").count(),0)
 await page.keyboard.press("Tab");assert.equal(await page.evaluate(()=>document.activeElement.classList.contains("sc-confirm")),true);await page.keyboard.press("Enter");await state(w,false);assert.equal(await val(w),"Q")
 // Manual keys reserved for focus/cancel still available by explicit selection.
 await tap(input);await w.getByRole("combobox",{name:"主按键"}).selectOption("Tab");await tap(w.getByRole("button",{name:"Ctrl",exact:true}));await tap(w.getByRole("button",{name:"保存快捷键"}));assert.equal(await val(w),"Ctrl + Tab")
 // Same combination should not produce duplicate update.
 const prev=await page.evaluate(()=>window.events.length);await tap(input);await tap(w.getByRole("button",{name:"Ctrl",exact:true}));await w.getByRole("combobox").selectOption("Tab");await tap(w.getByRole("button",{name:"保存快捷键"}));assert.equal(await page.evaluate(()=>window.events.length),prev)
 // Invalid programmatic value does not crash; malformed modifier set ignored.
 await page.evaluate(()=>window.setShortcut({mods:{Ctrl:true},key:"F8"}));await page.waitForTimeout(70);assert.equal(await val(w),"F8")
 await page.evaluate(()=>window.setShortcut({mods:["shift","Ctrl","CTRL"],key:"f12"}));await page.waitForTimeout(70);assert.equal(await val(w),"Ctrl + Shift + F12");await page.evaluate(()=>window.setShortcut({mods:["Bogus","Ctrl","Ctrl"],key:"k"}));await page.waitForTimeout(70);assert.equal(await val(w),"Ctrl + K")
 await page.evaluate(()=>window.setShortcut({mods:[],key:"UNKNOWN"}));await page.waitForTimeout(70);assert.equal(await val(w),"未设置")
 await page.evaluate(()=>window.setShortcut({mods:["Control","Alt","Shift","Meta","Ctrl"],key:"PageDown"}));await page.waitForTimeout(70);assert.equal(await val(w),"Ctrl + Alt + Shift + Meta + PageDown")
 await page.evaluate(()=>window.setOptions({label:"Keyboard command for switching project workspace and navigation actions",accent:"green",style:{"--shortcut-surface":"#123456","--shortcut-radius":"18px","--shortcut-key-radius":"10px"}}));await page.waitForTimeout(120);assert.equal(await w.locator(".sc-row").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(18, 52, 86)");assert.equal(await w.locator(".sc-row").evaluate(el=>getComputedStyle(el).borderRadius),"18px");assert.equal(await w.locator(".sc-key").first().evaluate(el=>getComputedStyle(el).borderRadius),"10px");assert.notEqual(await other.locator(".sc-row").evaluate(el=>getComputedStyle(el).backgroundColor),"rgb(18, 52, 86)")
 await page.locator(".settings").evaluate(el=>{el.style.width="220px";el.style.display="block"});await page.waitForTimeout(100);assert(await w.evaluate(el=>el.scrollWidth<=el.clientWidth+1));await shot("gh-skin-narrow")
 await tap(input);await page.evaluate(()=>window.setOptions({disabled:true}));await state(w,false);assert(await input.isDisabled())
 await page.evaluate(()=>window.setOptions({disabled:false}));await tap(input);await page.keyboard.press("Control+F2");await page.evaluate(()=>window.setMounted(false));await w.waitFor({state:"detached"});assert.equal(await w.count(),0);await page.keyboard.press("K");assert.equal(await val(other),"Shift + Q")
 await page.evaluate(()=>window.setMounted(true));await w.waitFor();await state(w,false);assert.equal(await val(w),"Ctrl + Alt + Shift + Meta + PageDown")
 await tap(w.locator(".sc-trigger"));await page.keyboard.press("Control+F2");await tap(w.getByRole("button",{name:"保存快捷键"}));assert.equal(await val(w),"Ctrl + F2")
}
async function built(browser){
 const {preview}=require("vite"), server=await preview({preview:{host:"127.0.0.1",port:0}})
 const base=server.resolvedUrls.local[0]
 try{
  for(const width of [1440,360])for(const theme of ["light","dark"]){
   const touch=width===360,page=await browser.newPage({viewport:{width,height:900},hasTouch:touch,isMobile:touch,colorScheme:theme})
   const errs=[];page.on("pageerror",e=>errs.push(e.message));await page.route("https://**/*",r=>r.abort())
   await page.goto(base+"docs/");const link=page.locator('#work-shortcut-chord .work-title a');assert.equal(await link.count(),1)
   const href=await link.getAttribute("href");assert(new URL(href,page.url()).href.endsWith("/shortcut-chord/"))
   if(await link.isVisible())await link.click();else await page.goto(new URL(href,page.url()).href)
   await page.locator("#demo .md-shortcut-chord").waitFor()
   for(const suffix of ["","demo.html"]){
    await page.goto(base+"shortcut-chord/"+suffix)
    const w=page.locator("#demo .md-shortcut-chord");await w.waitFor()
    assert.equal(await val(w),"Ctrl + Shift + K");const tap=el=>touch?el.tap():el.click()
    const expectedTheme=theme==="dark"?"dark":"light"
    const rootTheme=await page.locator("html").getAttribute("data-theme")
    if(rootTheme!==expectedTheme)await page.locator("#theme-toggle").click()
    await tap(w.locator(".sc-trigger"))
    if(touch){await tap(w.getByRole("button",{name:"Alt",exact:true}));await w.getByRole("combobox").selectOption("J")}
    else {await page.keyboard.press("Control+k");assert(!(await page.locator("dialog[open]").count()));await page.keyboard.press("Control+Shift+J")}
    await page.waitForTimeout(270);await page.screenshot({path:path.join(dir,`built-${suffix?"HTML":"React"}-${width}-${theme}-record.png`)})
    await tap(w.getByRole("button",{name:"保存快捷键"}));assert.equal(await val(w),touch?"Alt + J":"Ctrl + Shift + J")
    await tap(w.locator(".sc-trigger"));if(touch)await tap(w.getByRole("button",{name:"取消"}));else await page.keyboard.press("Escape");await state(w,false)
    assert.equal(await val(w),touch?"Alt + J":"Ctrl + Shift + J")
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"page overflow")
    await page.waitForTimeout(280);await page.screenshot({path:path.join(dir,`built-${suffix?"HTML":"React"}-${width}-${theme}-saved.png`)})
   }
   assert.deepEqual(errs,[]);await page.close();console.log("Built detail/HTML",width,theme,"PASS; gallery link, keyboard or touch, direct save and cancel, Ctrl+K stays in widget")
  }
 }finally{await server.close()}
}
async function main(){
 const browser=await chromium.launch({channel:"msedge"})
 try{
  if(process.argv.includes("--built")){await built(browser);return}
  for(const format of ["React","HTML"]){
    const {js,css}=await bundle(format)
    fs.writeFileSync(path.join(dir,format+".js"),js);fs.writeFileSync(path.join(dir,format+".css"),css)
    for(const mode of ["light","dark"]){const inner=(format==="HTML"?html:"");const handler=format==="HTML"?`<script>document.getElementById("app").addEventListener("shortcut-chord-change",e=>{const w=e.target;window.events.push([w.closest("aside")?"aside":"settings",e.detail.value]);w.setProps({...w.props,value:e.detail.value})});window.setShortcut=v=>{const w=document.querySelector(".settings md-shortcut-chord");w.setProps({...w.props,value:v})};window.setOptions=p=>{const w=document.querySelector(".settings md-shortcut-chord");w.setProps({...w.props,...p})};let removed;window.setMounted=show=>{if(!show){removed=document.querySelector(".settings md-shortcut-chord");removed.remove()}else if(removed){document.querySelector(".settings").append(removed);removed=null}};</script>`:"";fs.writeFileSync(path.join(dir,format+"-"+mode+".html"),shell(mode).replace('<div id="app"></div>','<div id="app">'+inner+'</div>')+`<link rel="stylesheet" href="${format}.css"><script>window.events=[]</script>${handler}<script src="${format}.js"></script>`)}
    for(const width of [1440,360])for(const theme of ["light","dark"]){
     const touch=width===360, page=await browser.newPage({viewport:{width,height:900},hasTouch:touch,isMobile:touch,reducedMotion:"no-preference",colorScheme:theme})
     const errors=[];page.on("pageerror",e=>errors.push(e.message))
     await page.setContent(shell(theme));await page.evaluate(()=>{window.events=[]})
     if(format==="HTML")await page.locator("#app").evaluate((el,html)=>{el.innerHTML=html;el.addEventListener("shortcut-chord-change",e=>{const w=e.target;window.events.push([w.closest("aside")?"aside":"settings",e.detail.value]);w.setProps({...w.props,value:e.detail.value})});window.setShortcut=v=>{const w=document.querySelector(".settings md-shortcut-chord");w.setProps({...w.props,value:v})};window.setOptions=p=>{const w=document.querySelector(".settings md-shortcut-chord");w.setProps({...w.props,...p})};let removed;window.setMounted=show=>{if(!show){removed=document.querySelector(".settings md-shortcut-chord");removed.remove()}else if(removed){document.querySelector(".settings").append(removed);removed=null}};},html)
     await page.addStyleTag({content:css});await page.addScriptTag({content:js})
     const w=page.locator(".settings .md-shortcut-chord"),other=page.locator("aside .md-shortcut-chord");await w.waitFor()
     const shot=name=>page.screenshot({path:path.join(dir,`${format}-${width}-${theme}-${name}.png`)})
     await shot("initial");await testWidget(page,w,other,touch,shot)
     await page.emulateMedia({reducedMotion:"reduce"})
     assert.equal(await w.locator(".sc-key").first().evaluate(el=>getComputedStyle(el).animationName),"none")
     const values=await page.evaluate(()=>window.events);assert.equal(values.length,4);assert.equal(values[1][1],null)
     await remoteStates(page,w,other,touch,shot);assert.deepEqual(errors,[])
     console.log(format,width,theme,"PASS real key capture or touch selector; cancel/blur, clear, 4-mod chord, controlled null, separate hosts, reduced motion")
     await page.close()
    }
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
