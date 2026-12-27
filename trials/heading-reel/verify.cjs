const {launch}=require("../../tests/browser.cjs")
const {build}=require("esbuild")
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path")
const {pathToFileURL}=require("node:url")
const out=path.resolve("node_modules/.review/heading-reel")
const dist=path.resolve("dist/trials/heading-reel")
fs.mkdirSync(out,{recursive:true})
const wait=(p,ms)=>p.waitForTimeout(ms)
const read=async r=>Number(await r.getAttribute("data-heading"))
const phase=async r=>r.getAttribute("data-phase")
const gap=(a,b)=>Math.abs(((a-b+540)%360)-180)
const pos=async r=>{const b=await r.locator(".hr-rail").boundingBox();return {x:b.x+b.width/2,y:b.y+b.height*.45,w:b.width}}
async function mouse(p,r,dx,interval=15,hold=0){
 const b=await pos(r);await p.mouse.move(b.x,b.y);await p.mouse.down()
 for(let i=1;i<=3;i++){await wait(p,interval);await p.mouse.move(b.x+dx*i/3,b.y)}
 if(hold)await wait(p,hold)
 await p.mouse.up()
}
async function check(p,r){
 await r.waitFor(); const slider=r.getByRole("slider")
 await slider.focus();await p.keyboard.press("Home");await wait(p,50);assert.equal(await read(r),0)
 await p.keyboard.press("ArrowLeft");await wait(p,50);assert.equal(await read(r),359)
 await p.keyboard.press("ArrowRight");await wait(p,50);assert.equal(await read(r),0)
 await p.keyboard.press("PageUp");await wait(p,50);assert.equal(await read(r),15)
 await p.keyboard.press("Shift+ArrowRight");await wait(p,50);assert.equal(await read(r),20)
 await mouse(p,r,-48,70,150);const stop=await read(r);await wait(p,350);assert.equal(await read(r),stop);assert.equal(await phase(r),"idle");assert.equal(stop,32)
 // The first 4px over a slow threshold crossing must not launch a fling.
 const start=await pos(r)
 await p.mouse.move(start.x,start.y);await p.mouse.down();await wait(p,85)
 await p.mouse.move(start.x-3,start.y);await p.mouse.move(start.x-4,start.y);await p.mouse.up()
 await wait(p,100);assert.equal(await read(r),(stop+1)%360);assert.equal(await phase(r),"idle")
 // Fast release must enter coast; immediately retake from current displayed position.
 await mouse(p,r,-100,5);await wait(p,45);assert.equal(await phase(r),"coast")
 const b=await pos(r);await p.mouse.move(b.x,b.y);await p.mouse.down();const grasp=await read(r)
 await wait(p,160);assert.equal(await read(r),grasp);assert.equal(await phase(r),"drag")
 await p.mouse.move(b.x+40,b.y);await wait(p,20);await p.mouse.move(b.x+20,b.y);await wait(p,150)
 const reverse=await read(r);assert.equal(reverse,(grasp+355)%360)
 await p.mouse.up();await wait(p,350);assert.equal(await read(r),reverse)
 // Direct tap and exact keyboard nudge.
 const b2=await pos(r);await p.mouse.click(b2.x+40,b2.y);await wait(p,300);assert.equal(await read(r),(reverse+10)%360)
 await r.getByRole("button",{name:"Increase heading by one degree"}).click();await wait(p,50)
 assert.equal(await read(r),(reverse+11)%360)
 // A second tap during an animated seek targets the tape actually under the pointer.
 const quick=await pos(r);await p.mouse.click(quick.x+100,quick.y);await wait(p,35);assert.equal(await phase(r),"seek")
 await p.mouse.move(quick.x-60,quick.y);await p.mouse.down();const targetFrom=await read(r);await p.mouse.up();await wait(p,350)
 assert(gap(await read(r),(targetFrom+345)%360)<=1);const finalTap=await read(r);await wait(p,350);assert.equal(await read(r),finalTap)
 // Repeated keyboard changes while coast is still moving terminate old animation.
 await mouse(p,r,-90,5);await wait(p,20);await slider.focus();await p.keyboard.press("Home");await p.keyboard.press("PageUp");await p.keyboard.press("ArrowRight");await wait(p,600)
 assert.equal(await read(r),16);assert.equal(await phase(r),"idle")
 // Cancel / lost capture / blur preserve last displayed degree.
 const b3=await pos(r);await p.mouse.move(b3.x,b3.y);await p.mouse.down();await p.mouse.move(b3.x-36,b3.y)
 const cancelled=await read(r);await p.keyboard.press("Escape");await p.mouse.up();await wait(p,200);assert.equal(await read(r),cancelled)
 await mouse(p,r,-80,5);await wait(p,25);await p.evaluate(()=>window.dispatchEvent(new Event("blur")));const blurred=await read(r);await wait(p,400);assert.equal(await read(r),blurred)
 await p.emulateMedia({reducedMotion:"reduce"});await mouse(p,r,-80,5);const reduced=await read(r);await wait(p,400);assert.equal(await read(r),reduced);assert.equal(await phase(r),"idle")
 await p.emulateMedia({reducedMotion:"no-preference"})
}
async function main(){
 const browser=await launch()
 try{
  const built=await build({stdin:{contents:`import React,{useState} from "react";import {createRoot} from "react-dom/client";import {HeadingReel} from "./trials/heading-reel/HeadingReel";function App(){const [v,set]=useState(68),[show,showSet]=useState(true),[disabled,disable]=useState(false),[label,lab]=useState("View heading");window.changeHeading=set;window.removeFirst=()=>showSet(false);window.disableFirst=disable;window.setLabel=lab;return <><main>{show&&<HeadingReel label={label} value={v} disabled={disabled} onChange={x=>{window.events.push(x);set(x)}}/>}</main><aside><h2>Light rig / independent azimuth</h2><HeadingReel defaultValue={225} label="灯位方位 Lighting azimuth" coast={false} style={{"--hr-accent":"#65e4cd","--hr-radius":"4px"}}/></aside></>};createRoot(document.getElementById("app")).render(<App/>);`,loader:"tsx",resolveDir:process.cwd()},bundle:true,jsx:"automatic",write:false,format:"iife",outfile:path.join(out,"fixture.js")})
  const js=built.outputFiles.find(x=>x.path.endsWith(".js")).text,css=built.outputFiles.find(x=>x.path.endsWith(".css")).text
  for(const format of ["React","HTML"])for(const [w,theme] of [[1440,"light"],[390,"dark"],[390,"light"],[1440,"dark"]]){
   const context=await browser.newContext({viewport:{width:w,height:900},hasTouch:w===390,isMobile:false})
   const p=await context.newPage(),errs=[];p.on("pageerror",e=>errs.push(e.message))
   await p.setContent('<html><style>body{margin:12px;background:'+(theme==="dark"?"#111518":"#f5f3ed")+';color:'+(theme==="dark"?"white":"#222")+';font:14px system-ui}main{max-width:520px;margin:auto}aside{width:240px;max-width:100%;margin:45px auto;border:1px solid #999;padding:8px;box-sizing:border-box}</style><body><div id="app"></div></body></html>')
   await p.evaluate(()=>{window.events=[]})
   if(format==="React"){await p.addStyleTag({content:css});await p.addScriptTag({content:js})}
   else{
    await p.locator("#app").evaluate(e=>e.innerHTML='<main><md-heading-reel data-props=\'{"label":"View heading","value":68}\'></md-heading-reel></main><aside><h2>Light rig / independent azimuth</h2><md-heading-reel style="--hr-accent:#65e4cd;--hr-radius:4px" data-props=\'{"label":"灯位方位 Lighting azimuth","defaultValue":225,"coast":false}\'></md-heading-reel></aside>')
    await p.addStyleTag({path:path.join(dist,"embed.css")});await p.addScriptTag({path:path.join(dist,"embed.js")})
    await p.evaluate(()=>{const el=document.querySelector("main md-heading-reel");window.changeHeading=v=>el.setProps({...el.props,value:v},false);window.removeFirst=()=>el.remove();window.disableFirst=disabled=>el.setProps({...el.props,disabled},false);window.setLabel=label=>el.setProps({...el.props,label},false);el.addEventListener("heading-reel-change",e=>{window.events.push(e.detail.value);window.changeHeading(e.detail.value)})})
   }
   const r=p.locator("main .hr-reel"),other=p.locator("aside .hr-reel");await r.waitFor();await other.waitFor()
   assert.equal(await read(r),68);assert.equal(await read(other),225)
   await p.screenshot({path:path.join(out,format+"-"+w+"-"+theme+".png")})
   await check(p,r)
   // External controlled replacement while dragging; no former pointer motion may reinstate old value.
   const b=await pos(r);await p.mouse.move(b.x,b.y);await p.mouse.down();await p.mouse.move(b.x-45,b.y)
   await p.evaluate(()=>window.changeHeading(271));await wait(p,70);assert.equal(await read(r),271)
   await p.mouse.move(b.x-90,b.y);await p.mouse.up();await wait(p,250);assert.equal(await read(r),271);assert.equal(await phase(r),"idle")
   await mouse(p,r,-75,5);await wait(p,35);await p.evaluate(()=>window.disableFirst(true));await wait(p,500);assert.equal(await phase(r),"idle");const disabled=await read(r);await p.getByRole("slider").first().dispatchEvent("keydown",{key:"ArrowRight"});assert.equal(await read(r),disabled)
   await p.evaluate(()=>{window.disableFirst(false);window.setLabel("用于全景摄影的超长中文 English descriptive heading control")});await wait(p,60)
   assert(await r.evaluate(e=>e.scrollWidth<=e.clientWidth+1));assert(await other.evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   assert.equal(await other.evaluate(e=>getComputedStyle(e.querySelector(".hr-number sup")).color),"rgb(101, 228, 205)")
   await other.getByRole("button",{name:"Increase heading by one degree"}).click();assert.equal(await read(other),226)
   if(w===390){
     // Real browser touch tap and touch drag (CDP).
     await other.getByRole("button",{name:"Decrease heading by one degree"}).tap();assert.equal(await read(other),225)
     const q=await pos(other),cdp=await context.newCDPSession(p)
     await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:q.x,y:q.y}]})
     await wait(p,30);await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:q.x-40,y:q.y}]})
     await wait(p,140);await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await wait(p,100)
     assert.equal(await read(other),235)
   }
   await p.evaluate(()=>window.removeFirst());await wait(p,80);assert.equal(await r.count(),0);await other.getByRole("button",{name:"Increase heading by one degree"}).click()
   assert.equal(await read(other),w===390?236:227);assert.deepEqual(errs,[]);console.log("PASS independent",format,w,theme)
   await context.close()
  }
  for(const name of ["index.html","demo.html"])for(const w of [1440,390])for(const theme of ["light","dark"]){
    const p=await browser.newPage({viewport:{width:w,height:900}});const errs=[];p.on("pageerror",e=>errs.push(e.message));await p.goto(pathToFileURL(path.join(dist,name)).href)
    await p.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("motion-daily-theme",t)},theme)
    const r=p.locator("#demo .hr-reel");await r.waitFor();assert.equal(await read(r),68)
    await p.screenshot({path:path.join(out,"site-"+name+"-"+w+"-"+theme+".png")})
    await check(p,r);assert.deepEqual(errs,[])
    const snippet=await p.locator('pre[data-code-panel="html"]').textContent();assert(!snippet.includes("github.io"));assert(snippet.includes("embed.js"))
    console.log("PASS built",name,w,theme);await p.close()
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
