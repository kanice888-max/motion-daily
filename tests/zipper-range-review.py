"""Real gallery, React/HTML, two independent structures and input checks."""
import os, sys, json, functools, http.server, threading, subprocess, math
from pathlib import Path
from html import escape
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1];dist=root/"dist"
out=Path(sys.argv[1] if len(sys.argv)>1 else "/tmp/md-zipper-verified");out.mkdir(exist_ok=True)
slug="zipper-range";tag="md-zipper-range"
# Independent structures: trim range beside a video/asset frame and price filter inside a narrow sidebar.
style="""<style>body{margin:0;font:15px/1.45 Arial,sans-serif;background:#f8f9fa;color:#27312c}main{padding:16px;display:grid;gap:16px}.edit{display:grid;grid-template-columns:1fr minmax(200px,460px);gap:15px}.film{aspect-ratio:16/9;border:1px solid #aaa;background:#dfe5e8;display:grid;place-items:center}.panel{background:#fff;padding:10px;min-width:0}.shop{display:grid;grid-template-columns:minmax(0,220px) 1fr;gap:18px}.filter{padding:10px;min-width:0;background:#26362d;color:#fff;--md-fg:#e7f2e8;--md-accent:#d8e98e;--md-on-accent:#27362d;--md-muted:#bfcaad;--md-border:#819181;--md-surface:#26362d}.items{padding:10px;border:1px solid #aaa}@media(max-width:620px){.edit,.shop{grid-template-columns:minmax(0,1fr)}.filter{width:min(220px,100%);box-sizing:border-box}}</style>"""
def wrap(a,b):
 return '<main><section class="edit"><div class="film">Video preview</div><div class="panel" id="a"><h2>Trim selection</h2>'+a+'</div></section><section class="shop"><aside class="filter" id="b"><h2>商品筛选</h2>'+b+'</aside><article class="items"><h2>设计商品</h2><p>12 件产品</p></article></section></main>'
a={"label":"Trim","min":0,"max":120,"step":1,"value":[32,86],"unit":"s"}
b={"label":"价格区间","min":0,"max":800,"step":10,"defaultValue":[180,550],"unit":"元"}
def elem(p):return '<md-zipper-range data-props="'+escape(json.dumps(p,ensure_ascii=False),quote=True)+'"></md-zipper-range>'
fixture=dist/"zipper-host.html";reactfixture=dist/"zipper-react.html"
fixture.write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">'+style+'<link rel=stylesheet href="zipper-range/embed.css"><script defer src="zipper-range/embed.js"></script>'+wrap(elem(a),elem(b))+'''<script>window.events=[];document.addEventListener("range-change",e=>{events.push(["change",e.detail.value]);if(e.target.closest("#a"))e.target.setProps({...e.target.props,value:e.detail.value})});document.addEventListener("range-preview",e=>events.push(["preview",e.detail.value]));</script>''')
entry=root/"zipper-test-fixture.tsx"
entry.write_text('''import {createRoot} from "react-dom/client"
import {useState} from "react"
import {ZipperRange,type Interval,type ZipperRangeProps} from "./components/inputs/zipper-range/ZipperRange"
;(window as any).events=[]
const a='''+json.dumps(a,ensure_ascii=False)+''' as ZipperRangeProps
const b='''+json.dumps(b,ensure_ascii=False)+''' as ZipperRangeProps
function Host({props}:{props:ZipperRangeProps}){const [value,setValue]=useState(props.value);return <ZipperRange {...props} value={value} onPreview={v=>(window as any).events.push(["preview",v])} onChange={v=>{(window as any).events.push(["change",v]);if(props.value)setValue(v)}}/>}
const ra=createRoot(document.getElementById("a")!),rb=createRoot(document.getElementById("b")!)
ra.render(<Host props={a}/>);rb.render(<Host props={b}/>);(window as any).unmountA=()=>ra.unmount()
''')
subprocess.run([str(root/"node_modules/.bin/esbuild"),str(entry),"--bundle","--format=iife","--jsx=automatic","--outfile="+str(dist/"zipper-react.js")],check=True,cwd=root)
reactfixture.write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">'+style+'<link rel=stylesheet href="zipper-react.css"><script defer src="zipper-react.js"></script>'+wrap("",""))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
def vals(widget):return tuple(float(widget.get_attribute(x)) for x in ("data-start","data-end"))
def waitval(widget,a,b):
 expect(widget).to_have_attribute("data-start",str(a));expect(widget).to_have_attribute("data-end",str(b))
def no_overflow(page,w):
 assert w.evaluate("e=>e.scrollWidth<=e.clientWidth+1"),w.bounding_box()
 assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
def drag(page,w,part,delta,touch=False,end=True):
 h=w.locator(".zr-"+part);h.scroll_into_view_if_needed()
 box=h.bounding_box();plot=w.locator(".zr-plot").bounding_box()
 x=box["x"]+box["width"]/2;y=box["y"]+box["height"]/2;dx=plot["width"]*delta
 if touch:
  cdp=page.context.new_cdp_session(page);cdp.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":[{"x":x,"y":y}]})
  for i in range(1,7):cdp.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":[{"x":x+dx*i/6,"y":y}]})
  cdp.send("Input.dispatchTouchEvent",{"type":"touchEnd" if end else "touchCancel","touchPoints":[]})
  cdp.detach()
 else:
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y,steps=8)
  if end:page.mouse.up()
  else:page.keyboard.press("Escape");page.mouse.up()
def common(page,w,touch=False):
 w.wait_for();waitval(w,32,86)
 assert w.locator(".zr-tooth[data-joined=true]").count() in (26,27,28)
 drag(page,w,"start",.10,touch);waitval(w,44,86)
 drag(page,w,"band",.10,touch);waitval(w,56,98)
 drag(page,w,"end",-.10,touch);waitval(w,56,86)
 # canceled interaction restores committed data and doesn't move range
 drag(page,w,"start",-.10,touch,end=False);waitval(w,56,86)
 start=w.get_by_role("slider",name="Clip range start");end=w.get_by_role("slider",name="Clip range end")
 start.focus();start.press("ArrowLeft");waitval(w,55,86)
 start.press("End");waitval(w,86,86)
 assert w.locator(".zr-tooth[data-joined=true]").count()==0
 # Both handles are still available at zero width, with separate vertical hit targets.
 assert start.bounding_box()["y"]+start.bounding_box()["height"]<=end.bounding_box()["y"]
 end.press("End");waitval(w,86,120)
 start.press("Home");waitval(w,0,120)
 assert w.locator(".zr-tooth[data-joined=true]").count()==60
 no_overflow(page,w)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),args=["--no-sandbox"])
 for width in (1440,390):
  for theme in ("light","dark"):
   ctx=browser.new_context(viewport={"width":width,"height":1000},has_touch=width==390,is_mobile=width==390)
   page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   for name,url,selector in [("gallery","docs/","#work-zipper-range"),("react",slug+"/","#demo"),("html",slug+"/demo.html","#demo")]:
    page.goto(base+url,wait_until="domcontentloaded")
    if page.locator("html").get_attribute("data-theme")!=theme:page.locator("#theme-toggle").click()
    row=page.locator(selector);row.scroll_into_view_if_needed();w=row.locator(".md-zipper-range");w.wait_for()
    row.screenshot(path=str(out/f"{name}-{width}-{theme}-default.png"))
    common(page,w,width==390)
    row.screenshot(path=str(out/f"{name}-{width}-{theme}-end.png"))
    if name=="react":
     page.get_by_role("button",name="切换示例").click()
     expect(w).to_have_attribute("data-start","180")
     expect(w).to_have_attribute("data-end","550")
   assert not errors,errors
   ctx.close();print("PASS gallery/React/HTML",width,theme,flush=True)
 for kind in ("host","react"):
  page=browser.new_page(viewport={"width":390,"height":1000},is_mobile=True,has_touch=True,reduced_motion="reduce")
  page.goto(base+"zipper-"+kind+".html");a=page.locator("#a .md-zipper-range");b=page.locator("#b .md-zipper-range")
  a.wait_for();b.wait_for();drag(page,a,"start",.1,True);waitval(a,44,86)
  assert page.evaluate("events.filter(x=>x[0]==='change').length")==1
  assert vals(b)==(180,550)
  # Cancel emits restoration preview but no commit
  drag(page,a,"end",.1,True,end=False);waitval(a,44,86)
  assert page.evaluate("events.filter(x=>x[0]==='change').length")==1
  assert page.evaluate("events.filter(x=>x[0]==='preview').at(-1)[1]")==[44,86]
  drag(page,b,"band",.1,True);assert vals(b)==(260,630)
  assert vals(a)==(44,86)
  assert a.locator(".zr-tooth").first.evaluate("e=>getComputedStyle(e).transitionDuration")=="0s"
  no_overflow(page,a);no_overflow(page,b)
  page.screenshot(path=str(out/f"independent-{kind}.png"))
  if kind=="host":
   widget=page.locator("#a md-zipper-range")
   # Invalid values, equal min/max, disabled, reversed values, fractional step and bounded band.
   widget.evaluate("e=>e.props={min:0,max:10.5,step:2,defaultValue:[2,10.5],label:'Fraction'}")
   expect(a).to_have_attribute("data-end","10.5")
   a.locator(".zr-band").press("Home");waitval(a,0,8.5)
   assert abs(vals(a)[1]-vals(a)[0]-8.5)<1e-8
   widget.evaluate("e=>e.props={min:5,max:5,defaultValue:[0,100]}")
   waitval(a,5,5);assert all(x.is_disabled() for x in a.locator("button").all())
   widget.evaluate("e=>e.props={min:0,max:100,defaultValue:[90,10],disabled:true}")
   waitval(a,10,90);assert all(x.is_disabled() for x in a.locator("button").all())
   widget.evaluate("e=>e.props={min:null,max:null,step:0,defaultValue:[null,null]}")
   waitval(a,28,72)
   # Narrow price label and one-step interval: no hidden digits; real band target >=44px.
   widget.evaluate("e=>e.props={min:0,max:1000000,step:1,defaultValue:[123456,987654],unit:'元',label:'价格区间'}")
   page.locator("#a").evaluate("e=>{e.style.width='210px';e.style.boxSizing='border-box'}")
   for face in a.locator(".zr-handle-face>span:last-child").all():
    assert face.evaluate("e=>e.scrollWidth<=e.clientWidth+1"),face.inner_text()
   no_overflow(page,a)
   # Extreme 12-digit bounds in a 180px host: full value remains visible, but wraps.
   widget.evaluate("e=>e.props={min:0,max:1000000000000,step:1,defaultValue:[123456789012,987654321098],unit:'元',label:'区间'}")
   page.locator("#a").evaluate("e=>e.style.width='180px'")
   face=a.locator(".zr-handle-face>span:last-child").first
   expect(face).to_have_text("123456789012元")
   assert face.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
   assert face.evaluate("e=>e.getBoundingClientRect().height>parseFloat(getComputedStyle(e).lineHeight)*1.5")
   no_overflow(page,a)
   page.screenshot(path=str(out/"extreme-long-value.png"))
   page.locator("#a").evaluate("e=>e.style.width='210px'")
   widget.evaluate("e=>e.props={min:0,max:120,defaultValue:[51,52],unit:'s',label:'Clip range'}")
   assert a.locator(".zr-band").bounding_box()["width"]>=44
   drag(page,a,"band",.1,True);waitval(a,63,64)
   widget.evaluate("e=>e.props={min:0,max:100,defaultValue:[30,80],label:'很长的混合标题 Test repeated words and additional text'}")
   page.locator("#a").evaluate("e=>e.style.width='180px'");no_overflow(page,a)
   page.locator("#a").evaluate("e=>e.remove()")
  else:page.evaluate("unmountA()")
  assert vals(b)==(260,630)
  page.close();print("PASS independent",kind,flush=True)
 browser.close()
for f in (entry,fixture,reactfixture,dist/"zipper-react.js",dist/"zipper-react.css"):f.unlink(missing_ok=True)
