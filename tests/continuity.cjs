// Run after build. --baseline records the old behavior without asserting continuity.
const { chromium } = require("playwright")
const { preview } = require("vite")
const assert = require("node:assert/strict")
const baseline = process.argv.includes("--baseline")
const out = "node_modules/.review/" + (baseline ? "before" : "after")
async function run() {
  const server = await preview({preview:{host:"127.0.0.1",port:0}})
  const base = server.resolvedUrls.local[0]
  let browser
  try {
    browser = await chromium.launch(process.platform==="win32" ? {channel:"msedge"} : {})
    const page = await browser.newPage({viewport:{width:1440,height:1000}})
    const errors = []
    page.on("pageerror", e=>errors.push(e.message))
    page.setDefaultTimeout(5000)
    await page.addInitScript(()=>{
      window.edit = (id,v)=>{
        const input = document.getElementById("edit-"+id)
        input.value = v
        input.dispatchEvent(new Event("input",{bubbles:true}))
      }
      window.frames = async (n=3)=>{while(n--) await new Promise(requestAnimationFrame)}
      Object.defineProperty(navigator,"clipboard",{value:{writeText:async data=>{window.copied=data}}})
    })
    for (const suffix of ["","demo.html"]) {
      const shot = name=>page.locator("#demo").screenshot({path:out+"/"+(suffix||"react")+"-"+name+".png"})
      await page.goto(base+"trials/line-reveal/"+suffix)
      await page.waitForSelector(".md-lr-content")
      await shot("line-default")
      await page.evaluate(async ()=>{
        document.querySelector("#lab-replay").click()
        await frames()
        window.first = document.querySelector(".md-lr-content")
        window.anim = first.getAnimations({subtree:true})[0]
        anim.pause()
        anim.currentTime = 280
      })
      await shot("line-motion")
      const result = await page.evaluate(async ()=>{
        let events=0
        const demo=document.querySelector("#demo")
        demo.addEventListener("md-preview",()=>events++)
        const observer=new MutationObserver(records=>events+=records.length)
        observer.observe(demo,{subtree:true,attributeFilter:["data-props"]})
        for(let i=0;i<10;i++)edit("delay",150+i*5)
        edit("duration",1300)
        await frames()
        observer.disconnect()
        return [first.isConnected,first.getAnimations({subtree:true})[0]===anim,anim.currentTime,events]
      })
      console.log(suffix||"React","same node, same animation, time, updates",result)
      if(!baseline){
        assert.deepEqual(result.slice(0,2),[true,true])
        assert(Math.abs(result[2]-560)<2)
        assert.equal(result[3],1)
      }
      await shot("line-tuned")
      await page.evaluate(async ()=>{
        edit("delay",250)
        document.querySelector("#lab-share").click()
        await frames()
        if(anim.playState==="paused")anim.play()
      })
      assert.equal(await page.evaluate(()=>JSON.parse(new URLSearchParams(new URL(copied).hash.slice(1)).get("config")).delay),250)
      await page.waitForFunction(()=>!document.querySelector(".md-lr-layers").childElementCount)
      await shot("line-end")
      if(!baseline){
        await page.evaluate(()=>edit("delay",260))
        await page.waitForFunction(()=>document.querySelector(".md-lr-layers").childElementCount>0)
        assert(await page.evaluate(()=>first.isConnected))
        await page.evaluate(async ()=>{
          const before=first.getAnimations({subtree:true})[0]
          document.querySelector('#edit-direction input[value="left"]').click()
          await frames()
          if(before.playState!=="idle" || !first.isConnected)throw Error("direction restart")
          document.querySelector('#preview-width input[value="240px"]').click()
          await frames()
          if(!first.getAnimations({subtree:true}).length)throw Error("resize replay")
          const layers=first.querySelector(".md-lr-layers")
          if(layers.getAttribute("aria-hidden")!=="true")throw Error("duplicated accessible text")
        })
      }
      await page.goto(base+"trials/tideprint/"+suffix)
      await page.waitForSelector(".md-tideprint path")
      await shot("tide-default")
      await page.evaluate(async ()=>{
        window.svg = document.querySelector(".md-tideprint")
        window.path = svg.querySelector("path")
        edit("period",6)
        await frames(8)
      })
      await shot("tide-motion")
      await page.evaluate(async ()=>{
        document.querySelector('#edit-motion input[value="still"]').click()
        await frames()
        window.frozen=path.getAttribute("d")
        document.querySelector('#preview-width input[value="240px"]').click()
        await frames()
      })
      const stable=await page.evaluate(()=>svg.isConnected && frozen===path.getAttribute("d"))
      console.log(suffix||"React","resize preserves Tideprint phase",stable)
      if(!baseline)assert(stable)
      await shot("tide-still")
      await page.evaluate(async ()=>{document.querySelector("#lab-replay").click();await frames()})
      assert(await page.evaluate(()=>path.isConnected && frozen!==path.getAttribute("d")))
      await shot("tide-replay")
      await page.evaluate(async ()=>{
        window.originPath=path.getAttribute("d")
        edit("period",8)
        document.querySelector("#lab-reset").click()
        await frames(5)
      })
      assert.equal(await page.inputValue("#edit-period"),"14")
      await page.waitForFunction(()=>path.getAttribute("d")!==originPath)
      await page.emulateMedia({reducedMotion:"reduce"})
      await page.waitForFunction(()=>matchMedia("(prefers-reduced-motion: reduce)").matches)
      await page.evaluate(async ()=>{await frames();window.reduced=path.getAttribute("d");await frames(6)})
      assert(await page.evaluate(()=>path.getAttribute("d")===reduced))
      if(!baseline)assert(await page.evaluate(()=>reduced===originPath),"reduced motion returns to the first frame")
      await page.emulateMedia({reducedMotion:"no-preference"})
    }
    assert.deepEqual(errors,[])
  } finally {await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
