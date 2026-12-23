"""Chromium review: npm run build, then CHROMIUM_BIN=... python tests/tideprint-review.py.
Requires Python playwright. Fixtures are written solely into dist/ and removed afterward."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
import os, subprocess, time, json, shutil
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(os.environ.get("REVIEW_DIR","/tmp/tide-review"))
OUT.mkdir(parents=True,exist_ok=True)
PORT=8775
BASE=f"http://127.0.0.1:{PORT}"
D=ROOT/"dist"
FIX=D/"tideprint-test"
FIX.mkdir(exist_ok=True)
CSS="""
body{font:16px system-ui;background:#faf9f5;color:#202020;margin:16px}
.hero{height:320px;max-width:850px;position:relative;isolation:isolate;overflow:hidden;background:#102b30;color:white}
.hero .effect{position:absolute;inset:0;z-index:-1}
.hero svg,.hero md-tideprint{width:100%;height:100%;object-fit:cover}
.hero .foreground{position:relative;display:grid;align-content:center;height:100%;padding:20px;max-width:260px;background:linear-gradient(90deg,#102b30 75%,transparent)}
.article{width:min(240px,100%);margin-top:24px;background:#fff;border:1px solid #ddd}
.article h2{font-size:18px;padding:0 12px;overflow-wrap:anywhere}
.article .effect{--md-radius:8px;--md-surface:#ede6d4;--md-tide-ink:#625f43;--md-accent:#b44f29}
button{min-height:44px} .spacer{height:150vh}
"""
html=lambda script,body: '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><style>'+CSS+'</style>'+script+body
host='<section class="hero"><div class="effect"><md-tideprint id="flow" data-props=\'{"fold":95,"period":8,"palette":"midnight"}\'></md-tideprint></div><div class="foreground"><h1>Ocean atlas</h1><button id="action" onclick="this.textContent=\'Opened\'">Read the atlas</button></div></section><article class="article"><div class="effect"><md-tideprint id="still" data-props=\'{"fold":35,"palette":"paper","motion":"still"}\'></md-tideprint></div><h2>海岸线的季节变化与沿岸记录</h2></article><div class="spacer"></div>'
(FIX/"html.html").write_text(html('<link rel=stylesheet href="../trials/tideprint/embed.css"><script defer src="../trials/tideprint/embed.js"></script>',host))
# Independently bundle the public React import in a host with a hero and article card.
fixture=FIX/"react.tsx"
fixture.write_text("""
import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import {Tideprint} from '../../trials/tideprint/Tideprint';
function Host(){
 const [config,setConfig]=useState({fold:95,period:8,palette:'midnight',motion:'flow'});
 const [show,setShow]=useState(true);
 const [clicked,setClicked]=useState(false);
 Object.assign(window,{configure:setConfig,detach:()=>setShow(false)});
 return <><section className="hero"><div className="effect">{show&&<Tideprint {...config as any}/>}</div><div className="foreground"><h1>Ocean atlas</h1><button id="action" onClick={()=>setClicked(true)}>{clicked?'Opened':'Read the atlas'}</button></div></section><article className="article"><div className="effect"><Tideprint fold={35} motion="still" palette="paper"/></div><h2>海岸线的季节变化与沿岸记录</h2></article><div className="spacer"/></>
}
createRoot(document.getElementById('app')!).render(<Host/>)
""")
subprocess.run([str(ROOT/"node_modules/.bin/esbuild"),str(fixture),"--bundle","--jsx=automatic","--outfile="+str(FIX/"react.js")],check=True,cwd=ROOT)
(FIX/"react.html").write_text(html('<link rel=stylesheet href="./react.css"><script defer src="./react.js"></script>','<div id=app></div>'))
server=subprocess.Popen(["python","-m","http.server",str(PORT),"--directory",str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.8)
errors=[]
def path(page,selector=".md-tideprint"):
 return page.locator(selector).first.locator("path").nth(16).get_attribute("d")
def changed(page,selector=".md-tideprint"):
 a=path(page,selector);page.wait_for_timeout(140);return path(page,selector)!=a
def wait(page,ms=1000):page.wait_for_timeout(ms)
def setup(browser,width,mobile=False,reduce=False):
 ctx=browser.new_context(viewport={"width":width,"height":900},is_mobile=mobile,has_touch=mobile,reduced_motion="reduce" if reduce else "no-preference")
 page=ctx.new_page();page.on("pageerror",lambda e:errors.append(str(e)));page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
 return ctx,page
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_BIN","/tmp/chromium"),args=["--no-sandbox","--disable-gpu"])
  for route in ["","demo.html"]:
   for width in [1440,390,320]:
    ctx,page=setup(b,width,width<500)
    page.goto(BASE+"/trials/tideprint/"+route)
    svg=page.locator(".md-tideprint")
    svg.wait_for();assert svg.locator("path").count()==37
    assert svg.get_attribute("aria-hidden")=="true"
    assert changed(page)
    svg.screenshot(path=str(OUT/f'{route or "react"}-{width}-flow.png'))
    page.locator('[data-preset="静版"]').click();svg.scroll_into_view_if_needed();wait(page)
    assert not changed(page);assert svg.get_attribute("data-palette")=="paper"
    page.locator("#edit-fold").evaluate("(e)=>{e.value=100;e.dispatchEvent(new Event('input',{bubbles:true}))}")
    wait(page,1200);a=path(page)
    assert not changed(page)
    page.locator("#lab-replay").click();wait(page,100)
    first=path(page);assert not changed(page)
    assert 'fold={100}' in page.locator('[data-code-panel="react"]').text_content()
    assert '"fold":100' in page.locator('[data-code-panel="html"]').text_content()
    page.locator('#preview-width input[value="240px"]').check();wait(page)
    assert svg.bounding_box()["width"]<=241
    page.locator("#theme-toggle").click();wait(page,100)
    svg.screenshot(path=str(OUT/f'{route or "react"}-{width}-paper.png'))
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    page.locator("#lab-reset").click();wait(page)
    assert page.locator("#edit-fold").input_value()=="72"
    assert page.locator("#edit-period").input_value()=="14"
    assert svg.get_attribute("data-palette")=="midnight"
    svg.scroll_into_view_if_needed()
    assert changed(page)
    page.emulate_media(reduced_motion="reduce");wait(page);assert not changed(page)
    page.emulate_media(reduced_motion="no-preference");wait(page);assert changed(page)
    ctx.close()
  # Both independent entry points, not just the default showcase: hero with reachable CTA + 240px card.
  for render in ["react","html"]:
   for width in [1100,360]:
    ctx,page=setup(b,width,width<500)
    page.goto(BASE+"/tideprint-test/"+render+".html")
    s=page.locator(".md-tideprint");s.nth(1).wait_for()
    assert s.count()==2
    assert changed(page,".hero .md-tideprint")
    assert not changed(page,".article .md-tideprint")
    page.locator("#action").focus();page.keyboard.press("Enter")
    assert page.locator("#action").text_content()=="Opened"
    if width<500:page.locator("#action").tap()
    page.screenshot(path=str(OUT/f'host-{render}-{width}.png'))
    if render=="react":
     update=lambda cfg:page.evaluate("c=>configure(c)",cfg)
    else:
     update=lambda cfg:page.locator("#flow").evaluate("(e,c)=>e.setAttribute('data-props',JSON.stringify(c))",cfg)
    update(dict(fold=0,period=4,palette="oxide",motion="still"));wait(page,1200)
    zero=path(page,".hero .md-tideprint")
    assert not changed(page,".hero .md-tideprint")
    # Repeated reverse changes settle on the newest target with no queued replays.
    for fold in [100,0,100,15,100]:
     update(dict(fold=fold,period=4,palette="oxide",motion="still"));wait(page,30)
    wait(page,1200);assert path(page,".hero .md-tideprint")!=zero
    assert not changed(page,".hero .md-tideprint")
    update(dict(fold=95,period=8,palette="midnight",motion="flow"));wait(page,150)
    page.evaluate("scrollTo(0,document.body.scrollHeight)");wait(page,280)
    assert not changed(page,".hero .md-tideprint")
    page.evaluate("scrollTo(0,0)");wait(page,280);assert changed(page,".hero .md-tideprint")
    if render=="react":page.evaluate("detach()")
    else:page.locator("#flow").evaluate("e=>e.remove()")
    wait(page,100);assert page.locator(".hero .md-tideprint").count()==0
    assert s.count()==1
    ctx.close()
  b.close()
 assert not errors,errors
 print("PASS: 6 site combinations + 4 independent host combinations; presets, code sync, reset, viewport, reduced motion, pause/resume, no errors")
finally:
 server.terminate()
 shutil.rmtree(FIX,ignore_errors=True)
