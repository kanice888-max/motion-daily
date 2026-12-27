const {launch}=require("./browser.cjs")
const {build}=require("esbuild")
const assert=require("node:assert/strict")
const path=require("node:path")
const fs=require("node:fs")
const {preview}=require("vite")
const entries=require("../catalog.json").filter(c=>[
  "contour-type","pivot-plate","aperture-type","heading-reel","shortcut-chord","palette-proof",
  "muse-avatar-stack","muse-magnet-button","muse-save-pulse","muse-caption-track"
].includes(c.slug))
const selectors={
  "contour-type":".ct-word","pivot-plate":".pivot-plate","aperture-type":".md-aperture-type",
  "heading-reel":".hr-reel","shortcut-chord":".md-shortcut-chord","palette-proof":".pp-root",
  "muse-avatar-stack":".md-stack","muse-magnet-button":".md-magnet","muse-save-pulse":".md-save","muse-caption-track":".md-caption"
}
async function exercise(page,host,s){
  const row=host.locator(selectors[s]).first()
  await row.waitFor({state:"attached"})
  if(s==="muse-avatar-stack"){
    const more=host.locator(".md-stack__more").first()
    await more.click()
    assert.equal(await more.getAttribute("aria-pressed"),"true")
    await more.click()
  }else if(s==="muse-save-pulse"){
    const edit=host.locator("input,textarea").first()
    await edit.fill("改写后的文档")
    await host.locator(".md-save.is-saved").first().waitFor({timeout:6000})
  }else if(s==="muse-caption-track"){
    const line=host.locator(".md-caption__line").nth(2)
    await line.click()
    await host.locator('.md-caption__line:nth-child(3)[aria-current=true]').first().waitFor()
    await host.locator(".md-caption__play").first().click()
  }else if(s==="muse-magnet-button"){
    await row.hover()
    await row.click()
    assert(await row.textContent())
  }else if(s==="pivot-plate"){
    await row.click()
    assert.equal(await row.getAttribute("aria-pressed"),"true")
  }else if(s==="heading-reel"){
    await row.getByRole("slider").press("ArrowRight")
    assert.equal(await row.getAttribute("data-heading"),"69")
  }else if(s==="shortcut-chord"){
    await row.locator(".sc-trigger").click()
    await page.keyboard.press("Escape")
  }else if(s==="palette-proof"){
    await row.locator('[data-id="iris"]').click()
    await page.keyboard.press("Escape")
  }
}

async function run(){
  assert.equal(entries.length,10)
  const index=JSON.parse(fs.readFileSync("dist/components.json","utf8"))
  for(const {slug,promotedFrom} of entries){
    assert.equal(promotedFrom,slug)
    assert.deepEqual(index.filter(c=>c.slug===slug).map(x=>[x.trial,x.path]),[[false,slug+"/"]])
    for(const f of ["index.html","demo.html","demo.js","embed.js","demo.css","embed.css"]){
      const file=fs.readFileSync("dist/"+slug+"/"+f)
      const old=fs.readFileSync("dist/trials/"+slug+"/"+f)
      assert(file.length&&old.length)
      if(!f.endsWith(".html"))assert(file.equals(old))
    }
  }
  const server=await preview({preview:{host:"127.0.0.1",port:0}})
  const base=server.resolvedUrls.local[0]
  let browser
  const errors=[]
  try{
    browser=await launch()
    for(const width of [1440,390]){
      const page=await browser.newPage({viewport:{width,height:920},hasTouch:width===390})
      page.setDefaultTimeout(5500)
      page.on("pageerror",e=>errors.push([page.url(),e.message]))
      await page.route("https://**/*",r=>r.abort())
      for(const group of ["dot","muse"]){
        await page.goto(base+(group==="dot"?"docs/":"muse/"))
        for(const theme of ["light","dark"]){
          await page.evaluate(t=>document.documentElement.dataset.theme=t,theme)
          for(const {slug} of entries.filter(e=>e.collection===group)){
            const card=page.locator("#work-"+slug)
            assert.equal(await card.count(),1)
            assert.equal(await page.locator('.trial-nav a[href*="/'+slug+'/"]').count(),0)
            const stage=card.locator(".gallery-demo")
            await stage.scrollIntoViewIfNeeded()
            await card.locator('[data-loaded="true"]').first().waitFor()
            if(theme==="light")await exercise(page,stage,slug)
            if(slug==="contour-type")await card.locator('input[name="bend"]').press("Home")
            if(slug==="aperture-type")await card.locator("[data-quick-replay]").click()
            assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug+" viewport overflow")
          }
          console.log("PASS gallery",group,width,theme)
        }
      }
      await page.close()
    }
    for(const c of entries){
      const s=c.slug, page=await browser.newPage({viewport:{width:390,height:900}})
      page.setDefaultTimeout(5000)
      page.on("pageerror",e=>errors.push([s,e.message]))
      await page.route("https://**/*",r=>r.abort())
      for(const file of ["","demo.html"]){
        await page.goto(base+s+"/"+file)
        await page.locator("#demo "+selectors[s]).first().waitFor({state:"attached"})
        assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),s+" page overflow")
        if(c.playground){
          await page.locator("[data-preset]").last().click()
          await page.waitForTimeout(100)
          const conf=await page.evaluate(()=>JSON.parse(document.querySelector('[data-code-panel="html"]').textContent.split("data-props='")[1].split("'")[0].replaceAll("&amp;","&")))
          const expected=Object.values(c.playground.presets).at(-1)
          for(const [key,val] of Object.entries(expected))assert.equal(conf[key],val,s+" "+key)
          await page.click("#lab-reset")
        }
      }
      if(s==="muse-avatar-stack"){
        for(const file of ["","demo.html"]){
          const config=JSON.stringify({size:54,overlap:4,max:8})
          await page.goto(base+s+"/"+file+"#"+new URLSearchParams({config}))
          const faces=page.locator("#demo .md-stack__face")
          await faces.nth(7).waitFor()
          await faces.first().focus()
          await page.waitForTimeout(700)
          assert(await faces.evaluateAll(nodes=>nodes.every(e=>e.getBoundingClientRect().right<=innerWidth+1)))
          assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),s+" expanded overflow")
        }
        await page.click("#lab-reset")
      }
      const read=k=>page.locator('[data-code-panel="'+k+'"]').textContent()
      const jsx=await read("react"),html=await read("html")
      const name=jsx.match(/^<(\w+)/)?.[1]
      const content=(name?'import { '+name+' } from "./'+name+'"\n':'')+(!name?jsx:'')+'\nimport {createRoot} from "react-dom/client"\ncreateRoot(document.getElementById("app")).render('+(name?jsx:"<Example/>")+')'
      const bundle=await build({stdin:{contents:content,loader:"tsx",resolveDir:path.resolve("trials",s)},jsx:"automatic",format:"iife",bundle:true,write:false,outfile:"example.js"})
      await page.goto("about:blank")
      await page.setContent('<!doctype html><main id="app"></main>')
      for(const file of bundle.outputFiles)if(file.path.endsWith(".css"))await page.addStyleTag({content:file.text})
      await page.addScriptTag({content:bundle.outputFiles.find(f=>f.path.endsWith(".js")).text})
      await exercise(page,page.locator("main"),s)
      await page.goto("about:blank")
      await page.route(base+"standalone.html",r=>r.fulfill({contentType:"text/html; charset=utf-8",body:"<!doctype html><main>"+html+"</main>"}))
      await page.goto(base+"standalone.html")
      await exercise(page,page.locator("main"),s)
      await page.close()
      console.log("PASS pages, copied React and HTML",s)
    }
    assert.deepEqual(errors,[])
  }finally{await browser?.close();await server.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
