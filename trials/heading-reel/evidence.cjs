const {launch}=require("../../tests/browser.cjs")
const {build}=require("esbuild")
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path")
const {pathToFileURL}=require("node:url")
const dist=path.resolve("dist/trials/heading-reel"),out=path.resolve("node_modules/.review/heading-reel")
const read=async r=>Number(await r.getAttribute("data-heading"))
const signed=(a,b)=>((a-b+540)%360)-180
const speed=async r=>Math.abs(Number(await r.getAttribute("data-speed")))
const pbox=async r=>{const b=await r.getByRole("slider").boundingBox();return {x:b.x+b.width/2,y:b.y+45}}
async function run(){
 const browser=await launch()
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}})
  await p.goto(pathToFileURL(path.join(dist,"index.html")).href)
  const r=p.locator("#demo .hr-reel");await r.waitFor()
  const react=await p.locator('pre[data-code-panel="react"]').textContent(),html=await p.locator('pre[data-code-panel="html"]').textContent()
  assert(react.includes("HeadingReel")&&html.includes("md-heading-reel"))
  // Use the actual displayed integration snippets without changing parameters.
  const copy=path.join(out,"copy.html");fs.writeFileSync(copy,'<!doctype html><meta name="viewport" content="width=device-width"><base href="'+pathToFileURL(dist).href+'/"><section id="copy">'+html+'</section>')
  await p.goto(pathToFileURL(copy).href);const c=p.locator(".hr-reel");await c.waitFor();assert.equal(await read(c),68)
  await c.getByRole("button",{name:"Increase heading by one degree"}).click();assert.equal(await read(c),69)
  const compiled=await build({stdin:{contents:'import {createRoot} from "react-dom/client";import {HeadingReel} from "./trials/heading-reel/HeadingReel";createRoot(document.querySelector("#app")).render('+react+')',loader:"tsx",resolveDir:process.cwd()},bundle:true,write:false,jsx:"automatic",format:"iife",outfile:path.join(out,"copy.js")})
  await p.goto("about:blank");await p.setContent('<div id="app"></div>');await p.addStyleTag({content:compiled.outputFiles.find(f=>f.path.endsWith(".css")).text});await p.addScriptTag({content:compiled.outputFiles.find(f=>f.path.endsWith(".js")).text});const rc=p.locator(".hr-reel");await rc.waitFor();assert.equal(await read(rc),68);await rc.getByRole("slider").focus();await p.keyboard.press("ArrowLeft");assert.equal(await read(rc),67)
  console.log("PASS actual displayed React/HTML usage independently")
  // Test a real, differently structured host: a compass readout in a map inspector,
  // the host renders the compass arrow, not the reusable control.
  for(const format of ["React","HTML"]){
    const q=await browser.newPage({viewport:{width:900,height:720}})
    await q.setContent('<style>body{font:15px system-ui;background:#dfe5d8;color:#25312c;margin:35px}.map{height:240px;background:repeating-linear-gradient(50deg,#b6c5b1 0 2px,transparent 2px 35px),repeating-linear-gradient(140deg,#b6c5b1 0 2px,transparent 2px 35px);display:grid;place-items:center;border:1px solid #879e8b}.map svg{background:#f8f7ef;border-radius:50%;border:1px solid #495c50}.map #arrow{transform-origin:60px 60px}.dock{display:flex;align-items:center;gap:24px;margin-top:16px}.dock #app{width:520px;max-width:100%;min-width:0}</style><h1>Map orientation</h1><div class="map"><svg width="120" height="120" viewBox="0 0 120 120"><text x="60" y="15" text-anchor="middle" font-size="12">N</text><path id="arrow" d="M60 22L72 78L60 69L48 78Z" fill="#c55e32"/></svg></div><div class="dock"><output id="angle">225°</output><div id="app"></div></div>')
    await q.evaluate(()=>{window.events=[];window.update=d=>{window.events.push(d);document.querySelector("#arrow").style.transform="rotate("+d+"deg)";document.querySelector("#angle").value=d+"°"};window.update(225)})
    if(format==="HTML"){
      await q.locator("#app").evaluate(e=>e.innerHTML='<md-heading-reel style="--hr-surface:#f7f6ef;--hr-track:#e9ede1;--hr-ink:#293c31;--hr-muted:#536b5c;--hr-border:#b6c4b5;--hr-accent:#bd582e" data-props=\'{"label":"地图朝向","value":225}\'></md-heading-reel>')
      await q.addStyleTag({path:path.join(dist,"embed.css")});await q.addScriptTag({path:path.join(dist,"embed.js")})
      await q.evaluate(()=>{const el=document.querySelector("md-heading-reel");el.addEventListener("heading-reel-change",e=>{window.update(e.detail.value);el.setProps({...el.props,value:e.detail.value},false)});window.external=v=>{window.update(v);el.setProps({...el.props,value:v},false)}})
    }else{
      const a=await build({stdin:{contents:`import {useState} from "react";import {createRoot} from "react-dom/client";import {HeadingReel} from "./trials/heading-reel/HeadingReel";function App(){const [v,set]=useState(225);window.external=x=>{window.update(x);set(x)};return <HeadingReel value={v} label="地图朝向" style={{"--hr-surface":"#f7f6ef","--hr-track":"#e9ede1","--hr-ink":"#293c31","--hr-muted":"#536b5c","--hr-border":"#b6c4b5","--hr-accent":"#bd582e"}} onChange={x=>{window.update(x);set(x)}}/>}createRoot(document.querySelector("#app")).render(<App/>);`,loader:"tsx",resolveDir:process.cwd()},bundle:true,write:false,jsx:"automatic",format:"iife",outfile:path.join(out,"map.js")})
      await q.addStyleTag({content:a.outputFiles.find(x=>x.path.endsWith(".css")).text});await q.addScriptTag({content:a.outputFiles.find(x=>x.path.endsWith(".js")).text})
    }
    const rr=q.locator(".hr-reel");await rr.waitFor();const b=await pbox(rr)
    // Same 80px distance but two input speeds. For a slow move, hold long
    // enough for release speed to die, then for fast release allow full coast.
    await q.mouse.move(b.x,b.y);await q.mouse.down()
    for(let i=1;i<=4;i++){await q.waitForTimeout(85);await q.mouse.move(b.x-i*20,b.y)}
    const slow=await speed(rr);await q.waitForTimeout(150);const slowAt=await read(rr);await q.mouse.up();await q.waitForTimeout(350);assert.equal(await read(rr),slowAt)
    await q.evaluate(()=>window.external(225));await q.waitForTimeout(70)
    await q.mouse.move(b.x,b.y);await q.mouse.down()
    for(let i=1;i<=4;i++){await q.waitForTimeout(5);await q.mouse.move(b.x-i*20,b.y)}
    const fast=await speed(rr);assert(fast>slow*1.8);const release=await read(rr);await q.mouse.up();await q.waitForTimeout(45)
    assert.equal(await rr.getAttribute("data-phase"),"coast")
    await q.screenshot({path:path.join(out,"map-"+format+"-motion.png")})
    const mismatches=await q.evaluate(()=>new Promise(resolve=>{const start=performance.now(),bad=[];function inspect(){const r=document.querySelector(".hr-reel"),n=r.dataset.heading,out=document.querySelector("#angle").value;if(n+"°"!==out)bad.push(n+"/"+out);if(performance.now()-start<950)requestAnimationFrame(inspect);else resolve(bad)}requestAnimationFrame(inspect)}));assert.deepEqual(mismatches,[]);const end=await read(rr),extra=signed(end,release)
    assert(extra>10);assert.equal(await q.locator("#angle").textContent(),end+"°")
    assert.equal(await q.locator("#arrow").evaluate(el=>el.style.transform),"rotate("+end+"deg)")
    // External update during release motion must win; new heading never changes again.
    await q.mouse.move(b.x,b.y);await q.mouse.down();await q.mouse.move(b.x-80,b.y);await q.mouse.up();await q.waitForTimeout(40)
    await q.evaluate(()=>window.external(5));await q.waitForTimeout(700);assert.equal(await read(rr),5);assert.equal(await q.locator("#angle").textContent(),"5°")
    await q.mouse.move(b.x,b.y);await q.mouse.down();await q.mouse.move(b.x-42,b.y)
    const kept=await read(rr);await rr.getByRole("slider").dispatchEvent("pointercancel",{pointerId:1,isPrimary:true});await q.mouse.up();await q.waitForTimeout(300);assert.equal(await read(rr),kept)
        await q.mouse.move(b.x,b.y);await q.mouse.down();await q.mouse.move(b.x+24,b.y)
    const lost=await read(rr);await rr.getByRole("slider").evaluate(e=>{if(e.hasPointerCapture(1))e.releasePointerCapture(1)});await q.mouse.move(b.x+50,b.y);await q.mouse.up();await q.waitForTimeout(270);assert.equal(await read(rr),lost);assert.equal(await rr.getAttribute("data-phase"),"idle")
    await q.setViewportSize({width:375,height:750});await q.locator(".dock").evaluate(el=>{el.style.display="block"});await q.locator("#app").evaluate(el=>{el.style.width="240px"});await q.waitForTimeout(80);assert(await rr.evaluate(el=>el.scrollWidth<=el.clientWidth+1));assert.equal(await read(rr),lost)
    const narrow=await pbox(rr);await q.mouse.click(narrow.x+16,narrow.y);await q.waitForTimeout(300);assert.equal(await read(rr),(lost+4)%360)
    await q.screenshot({path:path.join(out,"map-"+format+"-narrow.png")})
    console.log("PASS map host",format,"slow milli-deg/ms",slow,"fast",fast,"release extra degrees",extra,"held",slowAt,"external 5","cancel",kept)
    await q.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
