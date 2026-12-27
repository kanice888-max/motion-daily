// Compare the same UI before and after replacing system glyphs with local SVG.
const assert=require("node:assert/strict")
const {launch} = require("./browser.cjs")
const {preview}=require("vite")
const before=process.argv.includes("--before")
async function run(){
  const server=await preview({preview:{host:"127.0.0.1",port:0}})
  const base=server.resolvedUrls.local[0]
  let browser
  try{
    browser=await launch()
    for(const width of [1440,360]){
      const page=await browser.newPage({viewport:{width,height:950},isMobile:width===360,hasTouch:width===360,reducedMotion:"reduce"})
      const errors=[]
      page.on("pageerror",e=>errors.push(e.message))
      page.setDefaultTimeout(5000)
      const shot=async(name,sel)=>{
        const path="node_modules/.review/icons-"+(before?"before":"after")+"/"+width+"-"+name+".png"
        await (sel?page.locator(sel):page).screenshot({path})
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
      }
      await page.goto(base)
      await shot("landing")
      if(!before){
        assert.equal(await page.locator(".git-link").isVisible(),width>480)
        await page.locator("#watch").click()
        await page.locator("#leave .lucide-x").waitFor()
        await page.locator("#leave").click()
        assert.equal(await page.locator(".cinema").isVisible(),false)
      }
      await page.goto(base+"docs/")
      await page.locator(".finder-open").click()
      await page.fill("#find-work","Privacy Veil")
      const star=page.locator('#find-results [data-slug="dot-light-rake"] button')
      await star.click()
      await shot("finder",".finder")
      if(!before)assert(await star.evaluate(el=>getComputedStyle(el.querySelector("svg")).fill!=="none"))
      await page.keyboard.press("Escape")
      await page.goto(base+"trials/line-reveal/")
      await page.locator("#edit-delay").waitFor()
      await shot("controls")
      await page.locator("#theme-toggle").click()
      await shot("dark")
      if(!before){
        assert.equal(await page.locator("#theme-icon svg:visible").count(),1)
        assert(await page.locator("#theme-icon .lucide-sun").isVisible())
        assert.equal(await page.locator(".site-links svg:not([aria-hidden=true])").count(),0)
      }
      await page.locator("#theme-toggle").click()
      for(const slug of ["dot-light-rake","dot-orbit-order","dot-proof-lens","muse-tether-triage","trials/notice-ledger"]){
        await page.goto(base+slug+"/demo.html")
        await page.locator("#demo svg").first().waitFor({state:"attached"})
        await shot(slug.replace("/","-"),"#demo")
        if(!before)assert(await page.locator("#demo svg.lucide").count()>0,slug)
        if(!before && slug==="muse-tether-triage")assert(await page.evaluate(()=>{
          const card=document.querySelector(".md-tether__card").getBoundingClientRect()
          // Narrow layouts place the side hints above the card.
          return ["archive","snooze","pin","later"].every(name=>{
            const hint=document.querySelector(".md-tether__edge--"+name).getBoundingClientRect()
            return hint.width>0 && hint.height>0 && (hint.right<=card.left || hint.left>=card.right ||
              hint.bottom<=card.top || hint.top>=card.bottom)
          })
        }),"direction icons overlap the resting card")
      }
      assert.deepEqual(errors,[])
      await page.close()
      console.log(width,"site, search, dark theme, standalone components PASS")
    }
  }finally{await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
