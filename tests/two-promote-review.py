"""Hinge Nav and Margin Note formal entry QA: same-source pages, real hosts,
controlled/uncontrolled state, callbacks, keyboard/touch, extreme data and visual motion."""
import os,html,json,subprocess,threading,http.server,functools
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];dist=root/'dist';fd=dist/'two-host';fd.mkdir(exist_ok=True)
out=Path(os.getenv('REVIEW_DIR','/tmp/md-two-review'));out.mkdir(exist_ok=True)
data={
'hinge-nav':[dict(label='Studio navigation',items=[dict(id='a',label='Overview'),dict(id='b',label='Settings'),dict(id='c',label='Unavailable',disabled=True)],defaultValue='a',defaultOpen=True),
             dict(label='帮助',items=[dict(id='a',label='介绍'),dict(id='b',label='一个需要换行阅读的很长的文档章节'),dict(id='c',label='过期',disabled=True)],defaultValue='a',defaultOpen=True)],
'margin-note':[dict(title='Release notes',text='Current version changes.',note='Compatibility details and keyboard shortcuts.',noteLabel='Details'),
               dict(title='账单更新',text='新的付款方式从下月生效。',note='详细条款：已生成的账单会保留原支付方式。',noteLabel='条款')]}
style='''*{box-sizing:border-box}body{margin:16px;background:#f6f3e8;color:#302d27;font:16px Arial,sans-serif}main{display:grid;gap:20px;max-width:760px;margin:auto}article{max-width:720px;min-width:0}aside{width:min(236px,100%);background:#252832;color:#f8f6ef;padding:12px;--md-fg:#f8f6ef;--md-surface:#252832;--md-accent:#e9b45b;--md-menu-fg:#251b10;--md-note-fg:#251b10;--md-border:#80838b}h2{margin:0 0 12px;font-size:18px}button{font:inherit}md-hinge-nav,md-margin-note{display:block}'''
imports='import {HingeNav} from "../../trials/hinge-nav/HingeNav";import {MarginNote} from "../../trials/margin-note/MarginNote";'
entry=fd/'fixture.tsx';entry.write_text(imports+'\nimport React,{useState}from"react";import{createRoot}from"react-dom/client";const data='+json.dumps(data,ensure_ascii=False)+''';function App(){const q=new URLSearchParams(location.search),s=q.get("slug")!,mode=q.get("layout")==="b"?1:0,C:any=s==="hinge-nav"?HingeNav:MarginNote;const[p,set]=useState<any>(data[s][mode]),[events,record]=useState<any[]>([]),[mounted,mount]=useState(true);const node=mounted?<C {...p} onChange={(v:any)=>record(e=>[...e,v])}/>:null;
return <main>{mode?<aside><h2>Sidebar</h2>{node}</aside>:<article><h2>Primary content</h2>{node}</article>}<button id="update" onClick={()=>set(s==="hinge-nav"?{...p,value:"b",items:[{id:"b",label:"Updated destination"}]}:{...p,open:true,note:"Updated real details."})}>Update</button><button id="disable" onClick={()=>set({...p,disabled:true})}>Disable</button><button id="empty" onClick={()=>set(s==="hinge-nav"?{...p,items:[],value:undefined,disabled:false}:{...p,note:"",open:true,disabled:false})}>Empty</button><button id="mount" onClick={()=>mount(v=>!v)}>Mount</button><output id="events">{JSON.stringify(events)}</output></main>}createRoot(document.getElementById("root")!).render(<App/>);''')
subprocess.run([str(root/'node_modules/.bin/esbuild'),str(entry),'--bundle','--jsx=automatic','--outfile='+str(fd/'fixture.js')],cwd=root,check=True);entry.unlink()
shell=lambda s:'<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'+style+'</style>'+s
(fd/'react.html').write_text(shell('<link href="fixture.css" rel="stylesheet"><div id="root"></div><script defer src="fixture.js"></script>'))
for slug,rows in data.items():
 for i,cfg in enumerate(rows):
  tag='md-'+slug;elem=f"<{tag} data-props='{html.escape(json.dumps(cfg,ensure_ascii=False),quote=True)}'></{tag}>"
  area='aside' if i else 'article';event='hinge-change' if slug=='hinge-nav' else 'margin-change'
  js=f"""<script defer src="../{slug}/embed.js"></script><script>document.addEventListener('DOMContentLoaded',()=>{{let w=document.querySelector('{tag}'),parent=w.parentNode,events=[],p=JSON.parse(w.getAttribute('data-props'));w.addEventListener('{event}',e=>{{events.push(e.detail.value);document.getElementById('events').textContent=JSON.stringify(events)}});function update(v){{p={{...p,...v}};w.setProps(p)}};document.getElementById('update').onclick=()=>update({('{value:"b",items:[{id:"b",label:"Updated destination"}]}' if slug=='hinge-nav' else '{open:true,note:"Updated real details."}')});document.getElementById('disable').onclick=()=>update({{disabled:true}});document.getElementById('empty').onclick=()=>update({('{items:[],value:undefined,disabled:false}' if slug=='hinge-nav' else '{note:"",open:true,disabled:false}')});document.getElementById('mount').onclick=()=>w.isConnected?w.remove():parent.append(w)}})</script>"""
  (fd/f'{slug}-{i}.html').write_text(shell(f'<link rel="stylesheet" href="../{slug}/embed.css"><main><{area}><h2>{"Sidebar" if i else "Primary content"}</h2>{elem}</{area}><button id="update">Update</button><button id="disable">Disable</button><button id="empty">Empty</button><button id="mount">Mount</button><output id="events">[]</output></main>'+js))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/'
results=[]
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for slug in data:
  for host in [False,True]:
   for w in [1440,390]:
    for fmt in ['react','html']:
     mobile=w==390;mode=int(mobile);ctx=browser.new_context(viewport={'width':w,'height':960},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if mobile else 'no-preference');pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
     url=(f'two-host/react.html?slug={slug}&layout={"b" if mode else "a"}' if fmt=='react' else f'two-host/{slug}-{mode}.html') if host else f'{slug}/'+('index.html' if fmt=='react' else 'demo.html')
     pg.goto(base+url);d=pg.locator('.md-'+slug).first;d.wait_for();pg.wait_for_timeout(350)
     path=out/f'{slug}-{host}-{w}-{fmt}';shot=lambda n:d.screenshot(path=str(path)+'-'+n+'.png')
     click=lambda x:x.tap() if mobile else x.click()
     shot('initial')
     if slug=='hinge-nav':
      tr=d.locator('.hn-trigger');assert tr.get_attribute('aria-expanded')=='true'
      click(tr);pg.wait_for_timeout(350);assert tr.get_attribute('aria-expanded')=='false' and d.locator('.hn-fold').get_attribute('inert') is not None
      click(tr);pg.wait_for_timeout(340);lst=d.locator('.hn-list');assert lst.locator('button').count()>=2
      if host:assert lst.locator('button').last.is_disabled()
      if not mobile:tr.focus();pg.keyboard.press('Tab');assert 'hn-trigger' not in pg.locator(':focus').get_attribute('class') if pg.locator(':focus').get_attribute('class') else True
      click(lst.locator('button').nth(1));pg.wait_for_timeout(350);assert tr.get_attribute('aria-expanded')=='false';assert tr.evaluate("e=>e===document.activeElement")
      if host:assert json.loads(pg.locator('#events').inner_text())==['b']
      shot('selected');click(tr);pg.wait_for_timeout(330);pg.keyboard.press('Escape');pg.wait_for_timeout(350);assert tr.get_attribute('aria-expanded')=='false'
      for _ in range(4):click(tr);pg.wait_for_timeout(50)
      pg.wait_for_timeout(380);assert tr.get_attribute('aria-expanded')=='false'
      if host:
       click(pg.locator('#update'));pg.wait_for_timeout(100);assert tr.inner_text()=='Updated destination';click(pg.locator('#disable'));assert tr.is_disabled();click(pg.locator('#empty'));click(tr);pg.wait_for_timeout(330);assert d.locator('.hn-empty').is_visible()
     else:
      tr=d.locator('button');closed=d.bounding_box()['height'];assert closed<350,(w,closed)
      click(tr);pg.wait_for_timeout(85);shot('moving');pg.wait_for_timeout(350);assert tr.get_attribute('aria-expanded')=='true' and d.locator('.mn-gutter').get_attribute('inert') is None;shot('opened')
      click(tr);pg.wait_for_timeout(370);assert tr.get_attribute('aria-expanded')=='false';assert abs(d.bounding_box()['height']-closed)<2
      for _ in range(4):click(tr);pg.wait_for_timeout(50)
      pg.wait_for_timeout(350);assert abs(d.bounding_box()['height']-closed)<2
      if host:
       assert json.loads(pg.locator('#events').inner_text())==[True,False,True,False,True,False]
       click(pg.locator('#update'));pg.wait_for_timeout(350);assert tr.get_attribute('aria-expanded')=='true' and d.locator('.mn-paper p').inner_text()=='Updated real details.'
       click(pg.locator('#disable'));assert tr.is_disabled();click(pg.locator('#empty'));pg.wait_for_timeout(370);assert tr.is_disabled() and tr.get_attribute('aria-expanded')=='false'
      shot('restore')
     if host:
      click(pg.locator('#mount'));assert pg.locator('.md-'+slug).count()==0;click(pg.locator('#mount'));d.wait_for()
     assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),url
     assert not errors,errors
     if not host and fmt=='react':
      pg.locator('[data-example]').click();pg.wait_for_timeout(350);assert d.is_visible();shot('second-data')
     results.append([slug,host,w,fmt,'PASS']);print(results[-1],flush=True);ctx.close()
 browser.close()
(out/'results.json').write_text(json.dumps(results,ensure_ascii=False));assert len(results)==16
