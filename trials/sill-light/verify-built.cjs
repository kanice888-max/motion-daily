const {launch}=require("../../tests/browser.cjs"),{build}=require("esbuild"),fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict"),{pathToFileURL}=require("node:url")
const out=path.resolve("node_modules/.review/sill-light"),dist=path.resolve("dist/trials/sill-light")
const presets=[["石灰日光",66,-18,3,"plaster"],["低角暖阳",25,30,1,"honey"],["阴翳蓝调",85,-8,9,"blue-hour"]]
async function phase(r,o,a,s,p){await r.waitFor();const expect=[String(o),String(a),String(s),p],get=()=>r.evaluate(e=>[e.dataset.offset,e.dataset.angle,e.dataset.softness,e.dataset.palette]);let actual=await get();const start=Date.now();while(JSON.stringify(actual)!==JSON.stringify(expect)&&Date.now()-start<1800){await new Promise(f=>setTimeout(f,35));actual=await get()}assert.deepEqual(actual,expect)}
async function matrix(r){return r.locator(".sl-window").evaluate(e=>{const m=new DOMMatrix(getComputedStyle(e).transform);return [m.a,m.b,m.c,m.d,m.e,m.f]})}
async function settle(p,r,o){await p.waitForTimeout(590);assert(Math.abs((await matrix(r))[4]-(232+2.96*o))<1)}
async function inject(p,b){await p.addStyleTag({content:b.outputFiles.find(f=>f.path.endsWith(".css")).text});await p.addScriptTag({content:b.outputFiles.find(f=>f.path.endsWith(".js")).text})}
async function main(){const browser=await launch();try{
 for(const name of ["index.html","demo.html"])for(const [w,theme] of [[1440,"light"],[1440,"dark"],[390,"light"],[390,"dark"]]){
  const ctx=await browser.newContext({viewport:{width:w,height:930},hasTouch:w===390}),p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await p.goto(pathToFileURL(path.join(dist,name)).href);await p.evaluate(t=>{document.documentElement.dataset.theme=t;localStorage.setItem("motion-daily-theme",t)},theme);const r=p.locator("#demo .sl-root")
  await phase(r,66,-18,3,"plaster");assert.equal(await r.locator(".sl-grain").count(),1);await r.scrollIntoViewIfNeeded();await r.screenshot({path:path.join(out,name+"-"+w+"-"+theme+"-default.png")})
  const offset=p.locator("#edit-offset"),angle=p.locator("#edit-angle"),softness=p.locator("#edit-softness"),tap=async(q)=>w===390?q.tap():q.click()
  await offset.focus();await offset.press("Home");await p.waitForTimeout(60);await phase(r,0,-18,3,"plaster");await offset.press("End");await p.waitForTimeout(60);await phase(r,100,-18,3,"plaster");assert(await offset.evaluate(e=>document.activeElement===e));await settle(p,r,100)
  await angle.press("Home");await p.waitForTimeout(75);await phase(r,100,-32,3,"plaster");await angle.press("End");await p.waitForTimeout(75);await phase(r,100,32,3,"plaster")
  await softness.press("Home");await p.waitForTimeout(75);await phase(r,100,32,0,"plaster");await softness.press("End");await p.waitForTimeout(360);await phase(r,100,32,10,"plaster");assert.equal(await r.locator(".sl-panes").evaluate(e=>getComputedStyle(e).filter),"blur(10px)")
  for(const palette of ["honey","blue-hour","plaster"]){await tap(p.locator('label:has(input[name="palette"][value="'+palette+'"])'));await phase(r,100,32,10,palette)}
  await r.evaluate(e=>window.originalRoot=e)
  for(const [label,o,a,s,palette] of presets){await tap(p.locator('[data-preset="'+label+'"]'));await phase(r,o,a,s,palette);await settle(p,r,o);assert(await r.evaluate(e=>e===window.originalRoot));await r.screenshot({path:path.join(out,name+"-"+w+"-"+theme+"-"+palette+".png")})}
  // Rapid consecutive native range input updates, same selected DOM root and no old target recovery.
  await offset.focus();for(const key of ["Home","End","Home","End"]){await offset.press(key);await p.waitForTimeout(32)}await p.waitForTimeout(70);await phase(r,100,-8,9,"blue-hour");assert(await r.evaluate(e=>e===window.originalRoot));assert(await offset.evaluate(e=>document.activeElement===e));await settle(p,r,100)
  await tap(p.locator('label:has(input[name="preview-width"][value="240px"])'));assert(Math.abs((await r.boundingBox()).width-240)<2);assert(await r.evaluate(e=>e.scrollWidth<=e.clientWidth+1));await r.screenshot({path:path.join(out,name+"-"+w+"-"+theme+"-240.png")})
  await tap(p.locator("#lab-replay"));await p.waitForTimeout(80);await phase(r,100,-8,9,"blue-hour");await settle(p,r,100)
  await p.emulateMedia({reducedMotion:"reduce"});await tap(p.locator('[data-preset="低角暖阳"]'));await phase(r,25,30,1,"honey");assert.equal(await r.locator(".sl-window").evaluate(e=>getComputedStyle(e).transitionDuration),"0s");assert(Math.abs((await matrix(r))[4]-306)<.3)
  // Test actual shared config produced by built URL writer, rather than constructing a lookalike.
  await p.evaluate(()=>Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw Error("test clipboard unavailable")}}}));await tap(p.locator("#lab-share"));const share=await p.locator("#lab-fallback[open] textarea").inputValue();assert.deepEqual(JSON.parse(new URLSearchParams(new URL(share).hash.slice(1)).get("config")),{offset:25,angle:30,softness:1,palette:"honey"})
  await p.keyboard.press("Escape");await p.goto("about:blank");await p.goto(share);await phase(r,25,30,1,"honey");assert.equal(await offset.inputValue(),"25");await tap(p.locator("#lab-reset"));await p.waitForTimeout(65);await phase(r,66,-18,3,"plaster");assert.deepEqual(errors,[]);console.log("PASS built",name,w,theme);await ctx.close()
 }
 // Copy the actual generated snippets on both pages after adjusting to the non-default config.
 for(const name of ["index.html","demo.html"]){
  const p=await browser.newPage();await p.goto(pathToFileURL(path.join(dist,name)).href);await p.locator('[data-preset="阴翳蓝调"]').click();await p.waitForTimeout(80);const react=await p.locator('pre[data-code-panel="react"]').textContent(),html=await p.locator('pre[data-code-panel="html"]').textContent();assert(react.includes("offset={85}")&&html.includes("85"));
  const copy=path.join(out,"copy-"+name);fs.writeFileSync(copy,'<!doctype html><base href="'+pathToFileURL(dist).href+'/">'+html);await p.goto(pathToFileURL(copy).href);let r=p.locator(".sl-root");await phase(r,85,-8,9,"blue-hour");assert.equal(await r.locator(".sl-grain").count(),1)
  const b=await build({stdin:{contents:react.replace('from "./SillLight"','from "./trials/sill-light/SillLight"')+'\nimport {createRoot} from "react-dom/client";createRoot(document.querySelector("#app")).render(<Example/>)',loader:"tsx",resolveDir:process.cwd()},bundle:true,jsx:"automatic",format:"iife",write:false,outfile:path.join(out,"copy.js")});await p.goto("about:blank");await p.setContent('<div id="app"></div>');await inject(p,b);r=p.locator(".sl-root");await phase(r,85,-8,9,"blue-hour");assert(Math.abs((await matrix(r))[4]-483.6)<.3);assert.equal(await r.locator(".sl-panes").evaluate(e=>getComputedStyle(e).filter),"blur(9px)");console.log("PASS current generated snippets",name);await p.close()
 }
 }finally{await browser.close()}}
main().catch(e=>{console.error(e);process.exitCode=1})
