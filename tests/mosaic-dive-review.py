"""Browser integration for the real shared gallery, React, HTML, and two unrelated hosts."""
import functools,http.server,json,os,subprocess,sys,threading
from html import escape
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1];dist=root/"dist";out=Path(sys.argv[1] if len(sys.argv)>1 else "/tmp/md-mosaic-review");out.mkdir(exist_ok=True)
slug="mosaic-dive";tag="md-mosaic-dive"
record=next(i for i in json.loads((root/"catalog.json").read_text()) if i["slug"]==slug)
import re
from html import unescape
a=json.loads(unescape(re.search(r'data-props="([^"]+)"',record["element"]).group(1)))
b={"data":{"id":"budget","label":"展览预算","children":[{"id":"build","label":"制作","children":[{"id":"print","label":"物料印刷","value":84},{"id":"install","label":"安装搭建","value":66}]},{"id":"space","label":"场地","value":100},{"id":"event","label":"活动","value":60},{"id":"reserve","label":"预留","value":40}]},"unit":"千元","path":[]}
css="""<style>body{margin:0;font:15px/1.45 Arial,sans-serif;background:#f7f8fa;color:#27312c}main{padding:16px;display:grid;gap:18px}.studio{display:grid;grid-template-columns:1fr minmax(260px,520px);gap:18px}.art{height:260px;background:#dae5df;display:grid;place-items:center}.panel{min-width:0;background:white;padding:12px}.aside{display:grid;grid-template-columns:240px 1fr;gap:15px}.sidebar{min-width:0;padding:10px;background:#23382f;color:white;--md-mosaic-text:#f0f5ec;--md-mosaic-muted:#d4ddcf;--md-mosaic-line:#9aa99a}.sheet{padding:12px;border:1px solid #a5acaa}@media(max-width:650px){.studio,.aside{grid-template-columns:minmax(0,1fr)}.sidebar{width:220px}}</style>"""
def wrap(x,y):
 return '<main><section class="studio"><article class="art">Asset workspace</article><div class="panel" id="a"><h2>Storage by folder</h2>'+x+'</div></section><section class="aside"><aside class="sidebar" id="b"><h2>财务审批</h2>'+y+'</aside><article class="sheet"><h2>本期预算</h2><p>已复核</p></article></section></main>'
def elem(p):return '<md-mosaic-dive data-props="'+escape(json.dumps(p,ensure_ascii=False),quote=True)+'"></md-mosaic-dive>'
host=dist/"mosaic-host.html";react=dist/"mosaic-react.html"
host.write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">'+css+'<link rel=stylesheet href="mosaic-dive/embed.css"><script defer src="mosaic-dive/embed.js"></script>'+wrap(elem(a),elem(b))+'''<script>window.events=[];document.addEventListener('mosaic-navigate',e=>{events.push([e.target.closest('#a')?'a':'b',e.detail.value]);if(e.target.closest('#b'))e.target.setProps({...e.target.props,path:e.detail.value})});</script>''')
entry=root/"mosaic-fixture.tsx"
entry.write_text('''import {createRoot} from "react-dom/client";import {useState} from "react";import {MosaicDive,type MosaicDiveProps} from "./components/data/mosaic-dive/MosaicDive";(window as any).events=[];const a='''+json.dumps(a,ensure_ascii=False)+''' as MosaicDiveProps;const b='''+json.dumps(b,ensure_ascii=False)+''' as MosaicDiveProps;
function H({props,id}:{props:MosaicDiveProps,id:string}){const [path,setPath]=useState(props.path);const [data,setData]=useState(props.data);const [disabled,setDisabled]=useState(false);if(id==="b"){(window as any).setBData=setData;(window as any).disableB=setDisabled;(window as any).setBPath=setPath}return <MosaicDive {...props} data={data} path={path} disabled={disabled} onNavigate={v=>{(window as any).events.push([id,v]);if(props.path!==undefined)setPath(v)}}/>}
const ra=createRoot(document.getElementById("a")!),rb=createRoot(document.getElementById("b")!);ra.render(<H props={a} id="a"/>);rb.render(<H props={b} id="b"/>);(window as any).removeA=()=>ra.unmount()
''')
subprocess.run([str(root/"node_modules/.bin/esbuild"),str(entry),"--bundle","--format=iife","--jsx=automatic","--outfile="+str(dist/"mosaic-react.js")],check=True,cwd=root)
react.write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">'+css+'<link rel=stylesheet href="mosaic-react.css"><script defer src="mosaic-react.js"></script>'+wrap("",""))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=s.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{s.server_port}/"
def path(w,p):expect(w).to_have_attribute("data-path",json.dumps(p,separators=(",",":")))
def tap(w,id,touch=False):
 loc=w.locator(f'button[data-id="{id}"]')
 if touch:loc.tap()
 else:loc.click()
def overflow(p,w):
 assert w.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
 assert p.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
 for button in w.locator(".md-mosaic-tile").all():
  x=button.bounding_box()
  assert min(x["width"],x["height"])>=44,(x,button.inner_text())
def verify_tree(w,values):
 slots=w.locator(".md-mosaic-slot")
 assert slots.count()==len(values)
 if w.get_attribute("data-layout")=="mosaic":
  ratios=slots.evaluate_all("(es)=>es.map(e=>parseFloat(e.style.width)*parseFloat(e.style.height)/10000)")
  assert max(abs(x-y/sum(values)) for x,y in zip(ratios,values))<.0001,(ratios,values)
def sequence(p,w,touch=False,snapshot=None):
 path(w,[]);overflow(p,w);verify_tree(w,[460,290,140,110])
 if snapshot:snapshot("default")
 tap(w,"photo",touch);path(w,["photo"]);p.wait_for_timeout(410);verify_tree(w,[250,120,90])
 if snapshot:snapshot("branch")
 tap(w,"raw",touch);path(w,["photo","raw"]);p.wait_for_timeout(410)
 assert "25% of Studio assets" in w.inner_text()
 if snapshot:snapshot("leaf")
 back=w.get_by_role("button",name="Back to Photography")
 if touch:back.tap()
 else:back.click()
 path(w,["photo"]);p.wait_for_timeout(410)
 w.get_by_role("button",name="Back to Studio assets").press("Enter");path(w,[])
 p.wait_for_timeout(410);expect(w.locator('[data-id="photo"]')).to_be_focused()
 # Keyboard reroutes focus to parent control and survives rapid navigation.
 w.locator('[data-id="motion"]').press("Enter");path(w,["motion"])
 expect(w.get_by_role("button",name="Back to Studio assets")).to_be_focused()
 w.get_by_role("button",name="Back to Studio assets").press("Enter");path(w,[])
 p.wait_for_timeout(410);overflow(p,w)
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),args=["--no-sandbox"])
 for width in (1440,390):
  for theme in ("light","dark"):
   ctx=browser.new_context(viewport={"width":width,"height":1000},has_touch=width==390,is_mobile=width==390)
   page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   for name,url,selector in [("gallery","docs/","#work-mosaic-dive"),("react",slug+"/","#demo"),("html",slug+"/demo.html","#demo")]:
    page.goto(base+url,wait_until="domcontentloaded")
    if page.locator("html").get_attribute("data-theme")!=theme:page.locator("#theme-toggle").click()
    row=page.locator(selector);row.scroll_into_view_if_needed();w=row.locator(".md-mosaic");w.wait_for()
    page.wait_for_timeout(100)
    def snap(phase):row.screenshot(path=str(out/f"{name}-{width}-{theme}-{phase}.png"))
    sequence(page,w,width==390,snap)
    if name=="react":
     page.get_by_role("button",name="切换示例").click();expect(w.locator(".md-mosaic-title")).to_have_text("展览预算")
     tap(w,"build",width==390);path(w,["build"]);overflow(page,w)
   assert not errors,errors
   ctx.close();print("PASS gallery/React/HTML",width,theme,flush=True)
 for kind in ("host","react"):
  page=browser.new_page(viewport={"width":390,"height":1000},is_mobile=True,has_touch=True,reduced_motion="reduce")
  page.goto(base+"mosaic-"+kind+".html");a1=page.locator("#a .md-mosaic");b1=page.locator("#b .md-mosaic");a1.wait_for();b1.wait_for();page.wait_for_timeout(100)
  tap(a1,"photo",True);path(a1,["photo"]);path(b1,[])
  tap(b1,"build",True);path(b1,["build"]);path(a1,["photo"])
  assert page.evaluate("events")==[["a",["photo"]],["b",["build"]]]
  assert not a1.locator(".md-mosaic-layer").evaluate("e=>e.getAnimations().length")
  overflow(page,a1);overflow(page,b1)
  assert b1.locator(".md-mosaic-title").evaluate("e=>getComputedStyle(e).color")=="rgb(240, 245, 236)"
  assert b1.locator(".md-mosaic-back").evaluate("e=>getComputedStyle(e).color")=="rgb(240, 245, 236)"
  assert b1.locator(".md-mosaic-parent").evaluate("e=>getComputedStyle(e).color")=="rgb(212, 221, 207)"
  assert a1.locator(".md-mosaic-corner svg").count()==0  # leaf children only
  b1.get_by_role("button",name="Back to 展览预算").press("Enter");path(b1,[])
  assert b1.locator('.md-mosaic-tile[data-branch=true] svg').count()==1
  tap(b1,"build",True);path(b1,["build"])
  page.locator("main").screenshot(path=str(out/f"independent-{kind}.png"))
  # Controlled external update, invalid path/data, disabled, then unmount.
  if kind=="host":
   page.evaluate("()=>{let e=document.querySelector('#b md-mosaic-dive');e.setProps({...e.props,path:[],disabled:true})}")
  else:page.evaluate("()=>{setBPath([]);disableB(true)}")
  path(b1,[]);expect(b1.locator('[data-id="build"]')).to_be_disabled()
  if kind=="host":
   page.evaluate("()=>{let e=document.querySelector('#b md-mosaic-dive');e.setProps({...e.props,data:{id:'empty',label:'Empty',children:[{id:'bad',label:'Bad',value:-1}]},disabled:false})}")
  else:page.evaluate("()=>{disableB(false);setBData({id:'empty',label:'Empty',children:[{id:'bad',label:'Bad',value:-1}]})}")
  expect(b1.get_by_role("status")).to_have_text("No data")
  if kind=="host":
   page.evaluate("()=>document.querySelector('#a md-mosaic-dive').remove()")
   page.evaluate("()=>{let e=document.querySelector('#b md-mosaic-dive');e.setProps({...e.props,data:{id:'big',label:'超长业务名称用于测试窄屏显示',children:[{id:'long',label:'长名称用于测试',value:123456789012},{id:'small',label:'微小条目',value:0.1}]}})}")
  else:page.evaluate("()=>{removeA();setBData({id:'big',label:'超长业务名称用于测试窄屏显示',children:[{id:'long',label:'长名称用于测试',value:123456789012},{id:'small',label:'微小条目',value:0.1}]})}")
  expect(b1).to_have_attribute("data-layout","rows");overflow(page,b1)
  tap(b1,"small",True);path(b1,["small"]);expect(b1.locator(".md-mosaic-leaf-value")).to_contain_text("0.1");overflow(page,b1)
  page.close();print("PASS independent",kind,"controlled/callbacks, two instances, disabled/empty/extreme, reduced motion, unmount",flush=True)
 browser.close()
entry.unlink();host.unlink();react.unlink()
for path1 in dist.glob("mosaic-react.*"):path1.unlink()
print("PASS all real surfaces")
