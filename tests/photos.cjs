// npm run build, then node tests/photos.cjs with Playwright on NODE_PATH.
const {chromium}=require("playwright")
const {preview}=require("vite")
const assert=require("node:assert/strict")
const {pathToFileURL}=require("node:url")
const fs=require("node:fs")
const before=process.argv.includes("--before")
const rail="dot-rail-atlas",lane="trials/muse-lane-scrub"
const out="node_modules/.review/photos-"+(before?"before":"after")
async function run(){
  const server=await preview({preview:{host:"127.0.0.1",port:0}})
  const base=server.resolvedUrls.local[0]
  let browser
  try{
    browser=await chromium.launch(process.platform==="win32"?{channel:"msedge"}:{})
    for(const width of [1440,360]){
      const mobile=width===360
      const page=await browser.newPage({viewport:{width,height:950},isMobile:mobile,hasTouch:mobile,reducedMotion:mobile?"reduce":"no-preference"})
      page.setDefaultTimeout(5000)
      const errors=[]
      page.on("pageerror",e=>errors.push(e.message))
      page.on("requestfailed",r=>{if(r.resourceType()==="image")errors.push(r.url())})
      const click=el=>mobile?el.tap():el.click()
      const decoded=async el=>{
        if(before)return
        const urls=await el.locator("img").evaluateAll(async images=>Promise.all(images.map(async img=>{
          await img.decode()
          if(!img.naturalWidth)throw Error("empty image")
          return img.src
        })))
        assert(urls.length && urls.every(u=>u.includes("/assets/photos/")&&(u.startsWith(base)||u.startsWith("file:"))),urls)
      }
      for(const slug of [rail,lane]){
        for(const suffix of ["","demo.html"]){
          await page.goto(base+slug+"/"+suffix)
          const isRail=slug===rail
          const root=page.locator(isRail?".atlas":".md-ls")
          await root.waitFor()
          const shot=async label=>{
            await decoded(root)
            await root.screenshot({path:out+"/"+width+"-"+(isRail?"rail":"lane")+"-"+(suffix||"react")+"-"+label+".png"})
            assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
          }
          await shot("default")
          if(!before){
            const requested=await page.evaluate(()=>performance.getEntriesByType("resource").filter(r=>r.name.includes("/assets/photos/")).map(r=>r.name))
            assert.equal(requested.length,isRail?4:1)
            if(!isRail)assert(requested[0].endsWith("/surf.webp"))
          }
          const panels=root.locator(isRail?".atlas-panel":".md-ls__seg")
          for(let i=0;i<await panels.count();i++){
            await click(panels.nth(i))
            await page.waitForTimeout(mobile?60:100)
            await decoded(root)
            if(isRail)assert.equal(await root.getAttribute("data-active"),String(i))
            else assert(await panels.nth(i).evaluate(el=>el.classList.contains("is-current")))
            if(i===1)await shot("switch")
          }
          await page.waitForTimeout(400)
          await shot("last")
          const track=root.getByRole("slider")
          await track.press(isRail?"ArrowLeft":"Home")
          if(isRail)assert.equal(await root.getAttribute("data-active"),"2")
          else assert.equal(await track.getAttribute("aria-valuenow"),"0")
          if(!before){
            const target=root.locator(isRail?".atlas-track":".md-ls__stage")
            await target.scrollIntoViewIfNeeded()
            const {x,y,width:w,height:h}=await target.boundingBox()
            await page.mouse.move(x+w*.25,y+h*.85)
            await page.mouse.down()
            await page.mouse.move(x+w*.93,y+h*.85,{steps:5})
            await page.mouse.up()
            await page.waitForTimeout(420)
            if(isRail)assert.equal(await root.getAttribute("data-active"),"3")
            else assert.equal(await track.getAttribute("aria-valuenow"),"128")
            await decoded(root)
          }
          if(isRail&&!suffix){
            await click(page.locator("[data-example]"))
            assert.equal(await root.locator("img").count(),0)
          }
        }
        await page.goto(pathToFileURL("dist/"+slug+"/demo.html").href)
        const root=page.locator(slug===rail?".atlas":".md-ls")
        await root.waitFor()
        await decoded(root)
      }
      await page.goto(base+"docs/?category=layout")
      const gallery=page.locator("#work-dot-rail-atlas .atlas")
      await gallery.scrollIntoViewIfNeeded()
      await decoded(gallery)
      await page.goto(base+"trials/dot-rail-atlas/")
      const alias=page.locator(".atlas")
      await alias.waitFor()
      await decoded(alias)
      if(!before){
        await page.goto(base+"trials/muse-lane-scrub/demo.html")
        await page.locator(".md-ls__img").waitFor()
        await page.locator("md-muse-lane-scrub").evaluate(el=>{
          el.frames=[{id:"bad",time:0,label:"缺图",src:"data:image/webp;base64,AAAA"}]
        })
        await page.locator(".md-ls__ridge").waitFor()
      }
      assert.deepEqual(errors,[])
      console.log(width,"React, HTML, local files, gallery and trial alias PASS")
      await page.close()
    }
    if(!before){
      for(const slug of [rail,lane])for(const file of ["demo.js","embed.js"]){
        const code=fs.readFileSync("dist/"+slug+"/"+file,"utf8")
        assert(!code.includes("data:image/webp"))
        if(file==="embed.js")assert(!code.includes("assets/photos/"))
      }
    }
  }finally{await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
