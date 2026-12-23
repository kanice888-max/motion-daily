"""Real gallery, React/HTML pages and independent two-structure, two-instance tests."""
import sys, os, json, functools, http.server, threading, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]; dist=ROOT/"dist"
out=Path(sys.argv[1] if len(sys.argv)>1 else "/tmp/md-trace-check");out.mkdir(exist_ok=True)
src="trials/dot-ten/trace-receipt"
slug="dot-trace-receipt"
base_steps=[{"id":"a","title":"准备就绪","state":"done","detail":"12 个文件"},{"id":"b","title":"同步文件","state":"error","progress":64,"message":"网络中断，保留已完成的数据。"},{"id":"c","title":"验证","state":"waiting"}]
data={"title":"文件同步","steps":base_steps}
# Two genuinely different independent hosts: a compact sidebar beside document,
# and a broad inline operations table with an independently themed panel.
fixture=dist/"trace-review-host.html";reactfixture=dist/"trace-review-react.html"
hoststyle="""<style>body{margin:0;font:15px/1.4 Arial,sans-serif;color:#18251c;background:#f8f9fa}main{display:grid;gap:15px;padding:12px}.side{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,220px);gap:15px}.side article,.table{padding:12px;border:1px solid #ccc;min-width:0}.table{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}.dark{color:#ecf2ec;background:#26302f;--md-fg:#ecf2ec;--md-surface:#26302f;--md-accent:#92d5a7;--md-error:#ffad9b;--md-border:#87948b;--md-on-accent:#14301b;padding:10px;min-width:0}.light{padding:4px;min-width:0}@media(max-width:590px){.side,.table{grid-template-columns:minmax(0,1fr)}.side aside{width:min(220px,100%)}}</style>"""
def structure(a,b):
 return '<main><section class="side"><article><h2>项目文件</h2><p>素材清单与预览区</p></article><aside class="dark" id="a">'+a+'</aside></section><section class="table"><div><h2>批处理任务</h2><table><tbody><tr><th>队列</th><td>素材同步</td></tr></tbody></table></div><div class="light" id="b">'+b+'</div></section></main>'
from html import escape
def embed(props):return '<md-dot-trace-receipt data-props="'+escape(json.dumps(props,ensure_ascii=False),quote=True)+'"></md-dot-trace-receipt>'
fixture.write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">'+hoststyle+'<link rel=stylesheet href="'+slug+'/embed.css"><script defer src="'+slug+'/embed.js"></script>'+structure(embed(data),embed({"title":"发布任务","steps":[{"id":"p","title":"准备","state":"done"},{"id":"q","title":"构建","state":"running","progress":42}]})),encoding="utf-8")
# Bundle test-only React host using public props; no private nodes modified.
entry=ROOT/"trace-review-fixture.tsx"
entry.write_text('''import {createRoot} from "react-dom/client"
import {useState} from "react"
import {TraceReceipt, type TraceReceiptProps} from "./trials/dot-ten/trace-receipt/TraceReceipt"
const a='''+json.dumps(data,ensure_ascii=False)+''' as TraceReceiptProps
const b={title:"发布任务",steps:[{id:"p",title:"准备",state:"done"},{id:"q",title:"构建",state:"running",progress:42}]} as TraceReceiptProps
window.traceEvents=[]
function Host({initial}:{initial:TraceReceiptProps}){
 const [props,set]=useState(initial)
 const record=(action:string,id:string)=>window.traceEvents.push([initial.title,action,id])
 return <><TraceReceipt {...props} onSelect={id=>record("select",id)} onRetry={id=>record("retry",id)} onPause={id=>record("pause",id)} onResume={id=>record("resume",id)}/><button className="host-update" onClick={()=>set(p=>({...p,steps:p.steps.map(s=>s.id==="b"?{...s,state:"running",message:undefined}:s)}))}>宿主更新</button><button className="host-empty" onClick={()=>set(p=>({...p,steps:[]}))}>清空</button></>
}
createRoot(document.getElementById("a")!).render(<Host initial={a}/>)
createRoot(document.getElementById("b")!).render(<Host initial={b}/>)
''',encoding="utf-8")
subprocess.run([str(ROOT/"node_modules/.bin/esbuild"),str(entry),"--bundle","--format=iife","--jsx=automatic","--outfile="+str(dist/"trace-review-react.js")],check=True,cwd=ROOT)
reactfixture.write_text('<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">'+hoststyle+'<link rel=stylesheet href="trace-review-react.css"><script defer src="trace-review-react.js"></script>'+structure("",""),encoding="utf-8")
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(dist)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
def no_overflow(page,subject):
 assert subject.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
 assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
def check_event_demo(page,root,where,touch):
 def click(loc):loc.tap() if touch else loc.click()
 root.locator(".trace").wait_for()
 # The active error is shown once and waiting/done are not decorated with fictitious progress.
 expect(root.locator(".trace")).to_have_attribute("data-phase","error")
 assert root.locator(".trace-progress").count()==1
 assert root.locator(".trace-detail",has_text="Connection interrupted").count()==1
 row=root.locator(".trace-row[data-state=error]")
 assert row.locator(".trace-detail",has_text="Connection interrupted").is_visible()
 first=root.locator(".trace-name").first
 click(first);expect(first).to_have_attribute("aria-expanded","true")
 page.wait_for_timeout(290);expect(root.locator(".trace-row").first.locator(".trace-detail")).to_be_visible()
 # Reverse disclosure mid-motion and then settle.
 click(first);page.wait_for_timeout(45);click(first);page.wait_for_timeout(290);expect(first).to_have_attribute("aria-expanded","true")
 click(first);page.wait_for_timeout(300)
 action=root.get_by_role("button",name="Retry Transfer")
 if touch:click(action)
 else: action.focus();action.press("Enter")
 expect(root.locator(".trace")).to_have_attribute("data-phase","running")
 assert root.get_by_role("progressbar",name="Transfer").get_attribute("aria-valuenow")=="64"
 assert root.locator(".trace-detail",has_text="Connection interrupted").count()==0
 pause=root.get_by_role("button",name="Pause Transfer")
 if not touch:assert pause.evaluate("e=>e===document.activeElement")
 click(pause);expect(root.locator(".trace")).to_have_attribute("data-phase","paused")
 click(root.get_by_role("button",name="Resume Transfer"));expect(root.locator(".trace")).to_have_attribute("data-phase","running")
 expect(root.get_by_role("progressbar",name="Transfer")).to_have_attribute("aria-valuenow","64")
 no_overflow(page,root.locator(".trace"))
 root.screenshot(path=str(out/(where+"-running.png")))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),args=["--no-sandbox"])
 for width in (1440,390):
  for theme in ("light","dark"):
   ctx=b.new_context(viewport={"width":width,"height":1000},has_touch=width==390,is_mobile=width==390)
   page=ctx.new_page();err=[];page.on("pageerror",lambda e:err.append(str(e)))
   for where,path,selector in [("gallery","docs/","#work-"+slug),("react",slug+"/","#demo"),("html",slug+"/demo.html","#demo")]:
    page.goto(base+"/"+path,wait_until="domcontentloaded")
    if page.locator("html").get_attribute("data-theme")!=theme:page.locator("#theme-toggle").click()
    root=page.locator(selector);root.scroll_into_view_if_needed();root.locator(".trace").wait_for()
    root.screenshot(path=str(out/f"{where}-{width}-{theme}-default.png"))
    check_event_demo(page,root,f"{where}-{width}-{theme}",width==390)
    if where=="react":
     page.get_by_role("button",name="Switch example").click()
     expect(root.locator(".trace")).to_have_attribute("data-phase","running")
     assert root.get_by_role("progressbar",name="拣货").get_attribute("aria-valuenow")=="42"
   assert not err,err
   ctx.close();print("PASS gallery, React, HTML",width,theme,flush=True)
 # Two actual different layouts in each independent implementation; event/state parity.
 for kind in ("host","react"):
  page=b.new_page(viewport={"width":390,"height":900},has_touch=True,is_mobile=True,reduced_motion="reduce")
  page.goto(base+"/trace-review-"+kind+".html")
  a=page.locator("#a .trace");other=page.locator("#b .trace");a.wait_for();other.wait_for()
  if kind=="host":page.evaluate("""()=>{window.traceEvents=[];document.addEventListener('trace-retry',e=>window.traceEvents.push(['文件同步','retry',e.detail.value]))}""")
  btn=a.get_by_role("button",name="Retry 同步文件");btn.tap()
  expect(a).to_have_attribute("data-phase","error")
  expect(btn).to_have_attribute("aria-disabled","true")
  # It is still focusable but cannot duplicate an in-flight request.
  btn.evaluate("e=>e.click()")
  assert page.evaluate("window.traceEvents")==[["文件同步","retry","b"]]
  assert other.get_by_role("progressbar").get_attribute("aria-valuenow")=="42"
  if kind=="host":
   w=page.locator("#a md-dot-trace-receipt")
   w.evaluate("""e=>e.setProps({...e.props,steps:e.props.steps.map(s=>s.id==='b'?{...s,state:'running',message:undefined}:s)},false)""")
  else:page.locator("#a .host-update").click()
  expect(a).to_have_attribute("data-phase","running")
  assert a.get_by_role("progressbar").get_attribute("aria-valuenow")=="64"
  no_overflow(page,a);no_overflow(page,other)
  if kind=="host":
   # Direct public API: long text, undefined/NaN/negative/excess progress, empty, disabled.
   w.evaluate("""e=>e.setProps({title:'A very long mixed 标题 repeated repeated repeated',steps:[{id:'x',title:'超长无空格'.repeat(20),state:'running',progress:999},{id:'y',title:'Negative',state:'paused',progress:-4},{id:'z',title:'Unknown',state:'error',progress:NaN},{id:'done',title:'已完成',state:'done'}],disabled:true})""")
   expect(a.get_by_role("progressbar").first).to_have_attribute("aria-valuenow","100")
   expect(a.get_by_role("progressbar").nth(1)).to_have_attribute("aria-valuenow","0")
   assert a.get_by_role("progressbar").count()==2
   assert all(x.is_disabled() for x in a.get_by_role("button").all())
   no_overflow(page,a);w.evaluate("e=>e.setProps({title:'Empty',steps:[]})")
  else:page.locator("#a .host-empty").click()
  expect(a.get_by_text("No task steps")).to_be_visible()
  assert other.get_by_role("progressbar").get_attribute("aria-valuenow")=="42"
  page.screenshot(path=str(out/f"independent-{kind}.png"))
  page.locator("#a").evaluate("e=>e.remove()");expect(other).to_have_attribute("data-phase","running")
  page.close();print("PASS independent hosts",kind,flush=True)
 b.close()
for f in (entry,fixture,reactfixture,dist/"trace-review-react.js",dist/"trace-review-react.css"):f.unlink(missing_ok=True)
