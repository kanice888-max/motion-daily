// Local integration checks for standalone embeds, trial aliases and demo-only controls.
const {chromium}=require("playwright")
const {preview}=require("vite")
const {build}=require("esbuild")
const assert=require("node:assert/strict")
const fs=require("node:fs")
const catalog=require("../catalog.json")

function checkAliases(){
  const aliases=catalog.filter(c=>c.promotedFrom)
  for(const {slug,promotedFrom} of aliases){
    for(const file of ["index.html","demo.html","demo.js","demo.css","embed.js","embed.css"]){
      const old=fs.readFileSync("dist/trials/"+promotedFrom+"/"+file)
      assert(old.length>0)
      if(!file.endsWith(".html"))assert(old.equals(fs.readFileSync("dist/"+slug+"/"+file)))
    }
  }
  console.log(aliases.length,"legacy routes and assets PASS")
}

async function standalone(page,base){
  await page.goto(base+"fixture.html")
  await page.setContent('<meta name="viewport" content="width=device-width"><main style="max-width:240px"><p>联系 <md-privacy-veil></md-privacy-veil></p><aside><md-segmented-meter></md-segmented-meter></aside></main>')
  for(const slug of ["dot-light-rake","dot-range-echo"]){
    const old=base+"trials/"+slug+"/embed."
    await page.addStyleTag({url:old+"css"})
    await page.addScriptTag({url:old+"js"})
    for(const file of ["js","css"])assert(!fs.readFileSync("dist/"+slug+"/embed."+file,"utf8").includes("data-example"))
  }
  const veil=page.locator("md-privacy-veil")
  const button=veil.locator("button")
  await veil.evaluate(el=>el.setAttribute("data-props",JSON.stringify({inline:true,text:"example",label:"收件人"})))
  await button.click()
  await veil.evaluate(el=>{
    window.focused=el.querySelector("button")
    focused.focus()
    el.setAttribute("data-props",JSON.stringify({...el.props,label:"发件人"}))
  })
  await page.getByRole("button",{name:"隐藏发件人"}).waitFor()
  assert(await page.evaluate(()=>focused===document.activeElement))
  await page.keyboard.press("Escape")
  assert.equal(await button.getAttribute("aria-pressed"),"false")
  await button.click()
  await veil.evaluate(el=>el.replay())
  await page.getByRole("button",{name:"显示发件人"}).waitFor()
  assert(await page.evaluate(()=>!focused.isConnected))
  const meter=page.locator("md-segmented-meter")
  for(const [label,capacity,size] of [["预算",100,35],["存储",1024,512]]){
    await meter.evaluate((el,props)=>el.setAttribute("data-props",JSON.stringify(props)),{label,capacity,items:[{id:"one",size}]})
    const bar=page.getByRole("img",{name:label})
    await bar.waitFor()
    assert.equal(await bar.locator("span").evaluate(el=>el.style.width),size/capacity*100+"%")
    assert.equal((await bar.boundingBox()).width,240)
  }
  assert.equal(await page.locator(".md-panel,[data-example]").count(),0)
}

async function verifyTide(page,base,react){
  await page.goto(base+"fixture.html")
  const slot=react?'<div id="root"></div>':'<md-tideprint></md-tideprint>'
  await page.setContent('<meta name="viewport" content="width=device-width"><header style="max-width:640px">'+slot+'<button>Read</button></header><aside style="width:240px"><md-tideprint data-props=\'{"motion":"still","palette":"paper"}\'></md-tideprint></aside><div style="height:180vh"></div>')
  await page.addStyleTag({url:base+"trials/tideprint/embed.css"})
  await page.addScriptTag({url:base+"trials/tideprint/embed.js"})
  if(react){
    const result=await build({stdin:{contents:`
      import {createRoot} from "react-dom/client"
      import {Tideprint} from "./trials/tideprint/Tideprint"
      const root=createRoot(document.getElementById("root"))
      root.render(<Tideprint/>)
      window.detach=()=>root.unmount()
    `,loader:"tsx",resolveDir:process.cwd()},bundle:true,jsx:"automatic",write:false,outfile:"host.js"})
    await page.addScriptTag({content:result.outputFiles.find(f=>f.path.endsWith(".js")).text})
  }
  const line=page.locator("header path").nth(16)
  await line.waitFor({state:"attached"})
  await page.evaluate(()=>{
    window.live=document.querySelectorAll("header path")[16]
    window.still=document.querySelector("aside path")
    window.initial=still.getAttribute("d")
    window.start=live.getAttribute("d")
  })
  await page.waitForFunction(()=>live.getAttribute("d")!==start)
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight))
  await page.waitForTimeout(300)
  const paused=await line.getAttribute("d")
  await page.waitForTimeout(150)
  assert.equal(await line.getAttribute("d"),paused)
  await page.evaluate(()=>scrollTo(0,0))
  await page.waitForFunction(d=>live.getAttribute("d")!==d,paused)
  await page.evaluate(()=>window.detach ? detach() : document.querySelector("header md-tideprint").remove())
  assert.equal(await page.locator("svg").count(),1)
  assert(await page.evaluate(()=>!live.isConnected && still.getAttribute("d")===initial))
}
async function run(){
  checkAliases()
  const server=await preview({preview:{host:"127.0.0.1",port:0}})
  let browser
  try{
    browser=await chromium.launch(process.platform==="win32"?{channel:"msedge"}:{})
    const base=server.resolvedUrls.local[0]
    for(const width of [1440,360]){
      const page=await browser.newPage({viewport:{width,height:900},isMobile:width===360,hasTouch:width===360})
      page.setDefaultTimeout(5000)
      const errors=[]
      page.on("pageerror",e=>errors.push(e.message))
      await page.route(base+"fixture.html",route=>route.fulfill({contentType:"text/html",body:"<!doctype html>"}))
      await page.goto(base+"muse-settle-button/")
      await page.locator("#demo .md-sb").click()
      await page.locator('#demo [data-status="success"]').waitFor()
      await page.getByText("场景与测试",{exact:true}).click()
      await page.getByText("模拟失败",{exact:true}).waitFor()
      await page.getByText("返回按钮",{exact:true}).click()
      assert.equal(await page.locator("#demo section").count(),0)
      await standalone(page,base)
      for(const react of [false,true])await verifyTide(page,base,react)
      assert.deepEqual(errors,[])
      await page.close()
      console.log(width,"Settle, inline veil, meter, Tideprint pause/resume and detach PASS")
    }
  }finally{await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
