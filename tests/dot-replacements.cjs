/** Run after npm run build. */
const {launch} = require("./browser.cjs")
const {preview}=require("vite")
const assert=require("node:assert/strict")
const fs=require("node:fs")
const catalog=require("../catalog.json")
const entries=catalog.filter(c=>c.replaces)
const shots=process.env.REVIEW_DIR
const png=fs.readFileSync("brand/apple-touch-icon.png")
const file={name:"cover.png",mimeType:"image/png",buffer:png}
const pause=ms=>new Promise(r=>setTimeout(r,ms))
const keyFor=c=>c.title.toLowerCase().replaceAll(" ","-")
async function check(page,c,mobile,html){
  const key=keyFor(c)
  const w=page.getByTestId(key)
  const host=page.locator("md-"+key)
  const press=loc=>mobile?loc.tap():loc.click()
  const events=()=>page.evaluate(()=>window.changes)
  const examples=JSON.parse(fs.readFileSync("components/"+c.category+"/"+c.slug+"/demo.tsx","utf8").split("const examples=")[1].split(" as Parameters")[0])
  const fit=async()=>{
    assert(await w.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && document.documentElement.scrollWidth<=innerWidth+1),c.title+" overflow")
  }
  await w.waitFor()
  await w.scrollIntoViewIfNeeded()
  await page.evaluate(key=>{
    window.changes=[]
    document.addEventListener(key+"-change",e=>window.changes.push(e.detail.value?.name??e.detail.value))
  },key)
  const shot=async suffix=>{
    if(!shots)return
    await w.screenshot({path:shots+"/"+key+"-"+page.viewportSize().width+"-"+(html?"html":"react")+"-"+suffix+".png"})
  }
  for(const n of [0,1]){
    if(n){
      if(html)await host.evaluate((el,p)=>{el.props=p},examples[1])
      else await press(page.locator("[data-example]"))
      await pause(100)
    }
    await page.evaluate(()=>window.changes=[])
    await fit()
    await shot(n+"-start")
    switch(key){
      case "time-slots":{
        const days=w.locator(".ts-days button")
        const time=w.locator("input:enabled").last()
        await press(days.nth(1))
        assert.equal((await events()).length,0)
        await press(time)
        assert(await time.isChecked())
        await press(days.first())
        assert((await w.getByRole("status").innerText()).includes(examples[n].items[1].label))
        await w.locator("input:enabled").first().press("Space")
        assert(await w.locator("input:enabled").first().isChecked())
        break
      }
      case "image-drop":{
        const input=w.locator("input")
        await input.setInputFiles(file)
        await w.locator("img").waitFor()
        await shot(n+"-preview")
        await input.setInputFiles({...file,buffer:Buffer.from("not an image")})
        await w.getByRole("alert").waitFor()
        assert(await w.locator("img").isVisible())
        await press(w.getByRole("button",{name:"移除图片"}))
        await w.locator("img").waitFor({state:"detached"})
        if(html)assert.deepEqual(await events(),["cover.png",null])
        await input.setInputFiles(file)
        await w.locator("img").waitFor()
        break
      }
      case "privacy-veil":{
        const button=w.locator("button").first()
        assert.equal(await w.locator("code").count(),0)
        await press(button)
        assert.equal(await w.locator("code").textContent(),examples[n].text)
        await press(w.locator("button").last())
        await w.getByText("已复制").waitFor()
        assert.equal(await page.evaluate(()=>window.copied),examples[n].text)
        await button.press("Escape")
        assert.equal(await w.locator("code").count(),0)
        await button.press("Enter")
        break
      }
      case "priority-list":{
        const items=examples[n].items
        const first=()=>w.locator("li").first().getAttribute("data-id")
        const grip=w.locator(".pl-grip").first()
        await grip.scrollIntoViewIfNeeded()
        const r=await grip.boundingBox()
        const x=r.x+r.width/2,y=r.y+r.height/2
        const dy=(await w.locator("li").nth(1).boundingBox()).height+4
        if(mobile){
          const cd=await page.context().newCDPSession(page)
          const touch=(type,d)=>cd.send("Input.dispatchTouchEvent",{type,touchPoints:type==="touchEnd"?[]:[{x,y:y+d}]})
          await touch("touchStart",0)
          for(let j=1;j<=6;j++)await touch("touchMove",dy*j/6)
          await touch("touchEnd",0)
          await cd.detach()
        }else{
          for(const cancel of [true,false]){
            await page.mouse.move(x,y)
            await page.mouse.down()
            await page.mouse.move(x,y+dy,{steps:6})
            await shot(n+"-drag")
            if(cancel)await page.keyboard.press("Escape")
            await page.mouse.up()
            if(cancel){
              await pause(240)
              assert.equal((await events()).length,0)
              assert(Math.abs((await grip.boundingBox()).y-r.y)<1)
            }
          }
        }
        await pause(260)
        assert.equal(await first(),items[1].id)
        if(html)assert.equal((await events()).length,1)
        await w.locator("li").nth(1).locator("button").first().press("ArrowUp")
        assert.equal(await first(),items[0].id)
        await press(w.locator("li").first().locator("button").last())
        break
      }
      case "section-reader":{
        const body=w.locator(".sr-body")
        const tabs=w.locator(".sr-tabs button")
        await press(tabs.last())
        await pause(520)
        assert.equal(await tabs.last().getAttribute("aria-current"),"true")
        assert(await body.evaluate(e=>e.scrollTop>0 && Math.abs(e.scrollHeight-e.clientHeight-e.scrollTop)<2))
        await body.press("Home")
        await pause(400)
        assert.equal(await tabs.first().getAttribute("aria-current"),"true")
        await press(tabs.last())
        break
      }
      case "space-planner":{
        const boxes=w.locator("input:enabled")
        const status=w.getByRole("status")
        const initial=await status.innerText()
        await press(boxes.first())
        assert((await status.innerText()).includes("预计释放"))
        await boxes.last().press("Space")
        await press(w.getByRole("button"))
        assert.equal(await status.innerText(),initial)
        await press(boxes.last())
        break
      }
      default:throw Error(key)
    }
    await shot(n+"-mid")
    await pause(450)
    await fit()
    await shot(n+"-end")
    if(html)assert((await events()).length>0,key)
  }
  if(!html)return
  await host.evaluate(el=>{
    el.style.cssText="--md-surface:#202433;--md-fg:#fafafa;--md-accent:#9deaaa;--md-on-accent:#182233;--md-radius:5px;display:block;width:260px;max-width:100%"
    el.setAttribute("disabled","")
  })
  await pause(100)
  await fit()
  assert.equal(await w.locator("button:enabled,input:enabled").count(),0,key)
  await shot("disabled")
  await host.evaluate((el,p)=>{
    el.removeAttribute("disabled")
    el.props={...p,label:"长标签".repeat(16),items:[],text:""}
  },examples[0])
  await pause(100)
  await fit()
  await host.evaluate((el,p)=>{
    el.props=p
    el.after(el.cloneNode(true))
  },examples[0])
  await pause(100)
  assert.equal(await w.count(),2)
  await host.last().evaluate(el=>el.remove())
  const change=async data=>{
    await host.evaluate((el,data)=>el.setProps({...el.props,...data}),data)
    await pause(110)
    await fit()
  }
  if(key==="time-slots"){
    await change({value:"a1"})
    await press(w.locator("input:enabled").last())
    assert.equal(await w.locator("input:checked").inputValue(),"a1")
    await change({value:"a0"})
    assert.equal(await w.locator("input:checked").count(),0)
    assert((await w.innerText()).includes("重新选择"))
  }else if(key==="image-drop"){
    const field=w.locator("input")
    await field.setInputFiles({...file,mimeType:"text/plain"})
    await w.getByRole("alert").waitFor()
    await change({maxBytes:1})
    await field.setInputFiles(file)
    await w.getByText(/超过大小限制/).waitFor()
    await change({maxBytes:1000000})
    await w.evaluate((el,bytes)=>{
      const dataTransfer=new DataTransfer()
      dataTransfer.items.add(new File([new Uint8Array(bytes)],"test.png",{type:"image/png"}))
      el.dispatchEvent(new DragEvent("drop",{bubbles:true,dataTransfer}))
    },[...png])
    await w.locator("img").waitFor()
  }else if(key==="privacy-veil"){
    await change({text:"long.address.".repeat(5)+"@example.com"})
    await press(w.locator("button").first())
    await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error("denied")}})
    await press(w.locator("button").last())
    await w.getByText("请手动复制").waitFor()
    await fit()
    await page.evaluate(()=>window.dispatchEvent(new Event("blur")))
    await w.locator("code").waitFor({state:"detached"})
  }else if(key==="priority-list"){
    const items=[{id:"a",label:"文案审核".repeat(8)},{id:"b",label:"发布"}]
    await change({items})
    const grip=w.locator(".pl-grip").first()
    await grip.scrollIntoViewIfNeeded()
    const r=await grip.boundingBox()
    await page.mouse.move(r.x+12,r.y+10)
    await page.mouse.down()
    await page.mouse.move(r.x+12,r.y+110,{steps:6})
    await pause(210)
    await shot("unequal")
    await page.mouse.up()
    await pause(250)
    assert.equal(await w.locator("li").first().getAttribute("data-id"),"b")
    const up=w.locator("li").last().locator("button").first()
    await up.press("ArrowUp")
    assert.equal(await page.evaluate(()=>document.activeElement.getAttribute("aria-label")),"上移 "+items[0].label)
    await change({value:["b","a"]})
    await press(w.locator("li").first().locator("button").last())
    assert.equal(await w.locator("li").first().getAttribute("data-id"),"b")
  }else if(key==="section-reader"){
    await change({items:examples[0].items.map(x=>({...x,title:x.title.repeat(5)}))})
    const buttons=w.locator(".sr-tabs button")
    await buttons.last().click()
    await buttons.first().click()
    await pause(500)
    assert.equal(await w.locator(".sr-body").evaluate(el=>el.scrollTop),0)
  }else if(key==="space-planner"){
    await change({capacity:50,value:["docs","video"]})
    assert.equal(await w.locator("input:checked").count(),1)
    assert((await w.innerText()).includes("超出容量"))
    await press(w.locator("input:enabled").last())
    assert.equal(await w.locator("input:checked").count(),1)
    await change({capacity:0})
    await host.getByRole("alert").waitFor()
    await change({capacity:100,value:[]})
  }
  await fit()
}
async function main(){
  assert.equal(entries.length,6)
  const server=await preview({preview:{host:"127.0.0.1",port:4356}})
  const base=server.resolvedUrls.local[0]
  let browser
  try{
    browser=await launch()
    await Promise.all([1440,360].map(async width=>{
      const mobile=width<500
      const page=await browser.newPage({viewport:{width,height:900},hasTouch:mobile,isMobile:mobile,reducedMotion:mobile?"reduce":"no-preference"})
      const errors=[]
      page.on("pageerror",e=>errors.push(e.message))
      page.setDefaultTimeout(4000)
      await page.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async text=>{window.copied=text}}}))
      await page.goto(base+"docs/")
      for(const c of entries){
        const row=page.locator("#work-"+c.slug)
        await row.scrollIntoViewIfNeeded()
        await row.getByTestId(keyFor(c)).waitFor()
        assert((await row.locator("h2").innerText()).includes(c.title))
      }
      await page.locator("#theme-toggle").click()
      // Each independently bundled widget includes the shared styles.
      // Its palette and button metrics must match the isolated detail page.
      const palette=el=>[el,el.querySelector("button")].map(node=>{
        const s=getComputedStyle(node)
        return [s.backgroundColor,s.color,s.padding,s.borderWidth]
      })
      const gallery=new Map()
      for(const c of entries){
        gallery.set(c.slug,await page.getByTestId(keyFor(c)).evaluate(palette))
      }
      const routes=page.locator("#work-route-fork")
      const revision=page.locator("#work-revision-pick")
      await revision.scrollIntoViewIfNeeded()
      const revisionRadio=revision.locator('input[type="radio"]:enabled').first()
      await revisionRadio.press("Space")
      assert(await revisionRadio.isChecked())
      await routes.scrollIntoViewIfNeeded()
      const routeRadios=routes.locator('input[type="radio"]:enabled')
      assert.notEqual(await routeRadios.first().getAttribute("name"),await revisionRadio.getAttribute("name"))
      await routeRadios.last().press("Space")
      assert(await revisionRadio.isChecked())
      const route=await routes.locator("input:checked").inputValue()
      const slots=page.getByTestId("time-slots")
      await slots.locator("input:enabled").last().click()
      assert.equal(await slots.locator("input:checked").inputValue(),"a5")
      assert.equal(await routes.locator("input:checked").inputValue(),route)
      assert.deepEqual(errors,[])
      for(const c of entries){
        for(const html of [false,true]){
          console.log(width,c.title,html?"HTML":"React")
          try {
            await page.goto(base+c.slug+"/"+(html?"demo.html":""))
            assert.deepEqual(await page.getByTestId(keyFor(c)).evaluate(palette),gallery.get(c.slug),c.title)
            await check(page,c,mobile,html)
            assert.deepEqual(errors,[])
          } catch(error) {
            console.error(width,c.title,html?"HTML":"React",error)
            process.exitCode=1
            errors.length=0
          }
        }
      }
      await page.close()
    }))
    if(!process.exitCode)console.log("PASS six replacements")
  }finally{await browser?.close();await server.close()}
}
main().catch(err=>{console.error(err);process.exit(1)})
