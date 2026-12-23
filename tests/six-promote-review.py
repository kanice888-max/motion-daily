"""Full real React and HTML host verification for the six owner-selected trials."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,subprocess,json,html,threading,http.server,functools
root=Path(__file__).resolve().parents[1];dist=root/'dist';fd=dist/'six-review';fd.mkdir(exist_ok=True)
data={
'ink-register':[{'text':'PRINT\nSHIFT','offset':10,'align':'left'},{'text':'纸上的两个\n墨色层次','offset':5,'align':'center'}],
'scroll-shutter':[{'label':'阅读进度','height':165,'sections':[{'title':'Article '+str(i),'body':'A long line of document content. '*8} for i in range(5)]},{'label':'Help notes','height':132,'sections':[{'title':'使用步骤 '+str(i),'body':'确认所选步骤并继续阅读。'*12} for i in range(4)]}],
'pulse-stamp':[{'label':'Publishing','status':'working','progress':63},{'label':'同步素材','status':'error','progress':12}],
'line-reveal':[{'text':'A precise reveal across natural lines.','delay':55,'direction':'up','duration':300},{'text':'换行与标点\n"<字> & \' 😀 </script>"','delay':30,'direction':'left','duration':350}],
'spine-index':[{'items':[{'id':'a','label':'Overview','weight':3},{'id':'b','label':'Framework architecture','weight':9},{'id':'c','label':'Release','weight':2}],'defaultValue':'a','progress':.3},{'items':[{'id':'a','label':'这是实际很长的章节标题需要完整换行','weight':1},{'id':'b','label':'状态反馈与无障碍','weight':20},{'id':'c','label':'Finish','weight':5}],'defaultValue':'b','progress':.7}],
'notice-ledger':[{'label':'Notifications','items':[{'id':'a','title':'Review requested','description':'3 comments','tone':'info'},{'id':'b','title':'Deployment finished','tone':'success'},{'id':'c','title':'Storage nearly full','tone':'warning'}]},{'label':'消息','items':[{'id':'a','title':'一条完整的很长的工作通知','description':'这是一条不同业务数据的内容。','tone':'info'},{'id':'b','title':'库存不足','tone':'warning'},{'id':'c','title':'同步完成','tone':'success'}]}]
}
route=lambda slug:slug if (dist/slug/'index.html').exists() else 'trials/'+slug
names={'ink-register':'InkRegister','scroll-shutter':'ScrollShutter','pulse-stamp':'PulseStamp','line-reveal':'LineReveal','spine-index':'SpineIndex','notice-ledger':'NoticeLedger'}
style="""body{margin:16px;background:#f6f3e8;color:#302d27;font:16px Arial,sans-serif}*{box-sizing:border-box}main{display:grid;gap:24px;max-width:760px;margin:auto}article{max-width:720px;min-width:0}aside{width:min(260px,100%);background:#252832;color:#f8f6ef;padding:12px;--md-fg:#f8f6ef;--md-surface:#252832;--md-accent:#e9b45b;--md-border:#80838b;--md-reveal-color:#f8f6ef}h1,h2{margin:0 0 10px}h2{font-size:18px}header{margin-bottom:15px;border-bottom:1px solid #999;padding-bottom:8px}footer{margin-top:20px}.host-ink-register,.host-line-reveal{font-size:clamp(22px,7vw,58px);font-weight:740;line-height:1.08}.host-ink-register{color:#273756}.host-spine-index{font:14px Arial}.host-pulse-stamp{--md-stamp-size:92px}.body-scroll{max-height:145px;overflow:auto;border-bottom:1px solid #b1b1ab}.body-scroll p{min-height:80px;margin:8px 0}output{font:12px Arial}button{font:inherit}md-ink-register,md-line-reveal,md-scroll-shutter,md-spine-index,md-notice-ledger{display:block}md-pulse-stamp{display:inline-block}"""
imports='\n'.join(f'import {{{n}}} from "../../trials/{slug}/{n}";' for slug,n in names.items())
entry=fd/'fixture.tsx'
entry.write_text(imports+'''
import React,{useState}from'react';import{createRoot}from'react-dom/client';
const data='''+json.dumps(data,ensure_ascii=False)+''';const widgets={'''+','.join(f'"{k}":{v}' for k,v in names.items())+'''};
function App(){const q=new URLSearchParams(location.search),slug=q.get('slug')!,mode=q.get('layout')==='b'?1:0,C:any=widgets[slug],cfg:any=data[slug][mode];const [p,set]=useState(cfg),[event,setEvent]=useState(''),[visible,show]=useState(true);
const change=()=>{if(slug==='ink-register')set({...p,offset:p.offset===24?0:24});else if(slug==='pulse-stamp')set({...p,status:p.status==='success'?'waiting':'success',progress:p.status==='success'?0:100});else if(slug==='line-reveal')set({...p,restartKey:(p.restartKey||0)+1});};
const node=slug==='scroll-shutter'?<><C progress={p.progress??0} label={cfg.label}/><div className="body-scroll" tabIndex={0} onScroll={e=>{const c=e.currentTarget;set({...p,progress:c.scrollHeight>c.clientHeight?c.scrollTop/(c.scrollHeight-c.clientHeight)*100:0})}}>{cfg.sections.map((s:any)=><p key={s.title}>{s.title}: {s.body}</p>)}</div></>:slug==='notice-ledger'?<C {...p} onDismiss={(id:string)=>{set({...p,items:p.items.filter((v:any)=>v.id!==id)});setEvent(id)}}/>:slug==='spine-index'?<C {...p} onValueChange={(id:string)=>{setEvent(id);set({...p,value:id})}}/>:<C {...p}/>;
const section=<div className={'host-'+slug}>{visible?node:null}</div>;return <main>{mode?<aside><h2>Sidebar module</h2>{section}</aside>:<article><h2>Primary content</h2>{section}</article>}<div><button id="change" onClick={change}>Update</button><button id="unmount" onClick={()=>show(!visible)}>Mount</button><output id="event">{event}</output></div></main>}
createRoot(document.getElementById('root')!).render(<App/>);''')
subprocess.run([str(root/'node_modules/.bin/esbuild'),str(entry),'--bundle','--jsx=automatic','--outfile='+str(fd/'fixture.js')],cwd=root,check=True,stdout=subprocess.DEVNULL)
entry.unlink(missing_ok=True)
def shell(s):return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'+style+'</style><header>Independent host</header>'+s+'<footer>Host-owned layout</footer>'
(fd/'react.html').write_text(shell('<link href="fixture.css" rel="stylesheet"><div id="root"></div><script defer src="fixture.js"></script>'))
for slug,configs in data.items():
 for i,cfg in enumerate(configs):
  props=dict(cfg)
  tag='md-'+slug
  if slug=='scroll-shutter':props={'label':cfg['label'],'progress':0}
  if slug=='spine-index':element=f"<{tag} items='{html.escape(json.dumps(cfg['items'],ensure_ascii=False),quote=True)}' value='{cfg['defaultValue']}' progress='{cfg['progress']}'></{tag}>"
  elif slug=='notice-ledger':element=f"<{tag} label='{html.escape(cfg['label'])}' items='{html.escape(json.dumps(cfg['items'],ensure_ascii=False),quote=True)}'></{tag}>"
  else:element=f"<{tag} data-props='{html.escape(json.dumps(props,ensure_ascii=False),quote=True)}'></{tag}>"
  if slug=='scroll-shutter':element+= '<div class="body-scroll" tabindex=0>'+''.join('<p>'+html.escape(s['title']+': '+s['body'])+'</p>' for s in cfg['sections'])+'</div>'
  host='aside' if i else 'article'
  cfgjs=json.dumps(props,ensure_ascii=False).replace('<','\\u003c')
  js=f"""<script defer src="../{route(slug)}/embed.js"></script><script>document.addEventListener('DOMContentLoaded',()=>{{let widget=document.querySelector('{tag}'),base={cfgjs};document.querySelector('#change').onclick=()=>{{if('{slug}'==='ink-register')widget.setProps({{...base,offset:24}});if('{slug}'==='pulse-stamp')widget.setProps({{...base,status:'success',progress:100}});if('{slug}'==='line-reveal')widget.replay()}};widget.addEventListener('spine-change',e=>document.querySelector('#event').textContent=e.detail.id);widget.addEventListener('notice-dismiss',e=>document.querySelector('#event').textContent=e.detail.id);const sc=document.querySelector('.body-scroll');if(sc)sc.addEventListener('scroll',()=>widget.setProps({{...base,progress:sc.scrollHeight>sc.clientHeight?sc.scrollTop/(sc.scrollHeight-sc.clientHeight)*100:0}}));let parent=widget.parentNode;document.querySelector('#unmount').onclick=()=>{{if(widget.isConnected)widget.remove();else parent.prepend(widget)}};}})</script>"""
  (fd/f'{slug}-{i}.html').write_text(shell(f'<link rel="stylesheet" href="../{route(slug)}/embed.css"><main><{host}><h2>{"Sidebar module" if i else "Primary content"}</h2><div class="host-{slug}">{element}</div></{host}><div><button id="change">Update</button><button id="unmount">Mount</button><output id="event"></output></div></main>'+js))
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/';review=Path(os.getenv('REVIEW_DIR','/tmp/six-after'));review.mkdir(exist_ok=True)
sels={s:'.md-'+s for s in names};sels['spine-index']='.md-si';sels['notice-ledger']='.md-notice-ledger'
def click(loc,mobile): (loc.tap() if mobile else loc.click())
def run(page,slug,host,mobile):
 w=page.locator(sels[slug]).first;w.wait_for();w.scroll_into_view_if_needed()
 if slug=='ink-register':
  assert w.locator('.ir-under').inner_text()==w.locator('.ir-top').inner_text()
  assert w.locator('.ir-mark').count()==(0 if host else 2)
  if host:click(page.locator('#change'),mobile)
  else:page.locator('#edit-offset').focus();page.keyboard.press('End')
  page.wait_for_timeout(400)
  assert w.evaluate("e=>e.style.getPropertyValue('--register-offset')")=='24px'
  assert w.locator('.ir-under').evaluate('e=>[e.offsetWidth,e.offsetHeight]')==w.locator('.ir-top').evaluate('e=>[e.offsetWidth,e.offsetHeight]')
 elif slug=='scroll-shutter':
  assert w.get_attribute('role')=='progressbar' and w.locator('i>b').count()==12
  assert w.locator('article').count()==0
  sc=page.locator('.body-scroll' if host else '.ss-scroll');sc.focus();page.keyboard.press('End');page.wait_for_timeout(200);assert w.get_attribute('aria-valuenow')=='100'
  page.keyboard.press('Home');page.wait_for_timeout(200);assert w.get_attribute('aria-valuenow')=='0'
  page.wait_for_function("()=>new DOMMatrixReadOnly(getComputedStyle(document.querySelector('.md-scroll-shutter i b')).transform).m22<.01",timeout=2500)
  sc.evaluate('(e)=>e.scrollTop=(e.scrollHeight-e.clientHeight)*.55');page.wait_for_timeout(200);assert 52<=int(w.get_attribute('aria-valuenow'))<=58
 elif slug=='pulse-stamp':
  assert w.locator('.ps-label').count()==0 and w.locator('.ps-notches i').count()==24
  if host:click(page.locator('#change'),mobile)
  else:page.locator('input[name=status][value=success]').check()
  page.wait_for_timeout(150);assert w.get_attribute('data-status')=='success';assert w.locator('.ps-notches i[data-lit=true]').count()==24
 elif slug=='line-reveal':
  text=w.locator('.md-lr-content > span:first-child').text_content();assert text and w.locator('.md-lr-layers').get_attribute('aria-hidden')=='true'
  if host:click(page.locator('#change'),mobile)
  else:
   page.locator('#edit-text').fill('真实换行\n"<字> & \' 😀 </script>"');page.wait_for_timeout(200)
   text=w.locator('.md-lr-content > span:first-child').text_content();assert ' </script>' in text
  page.wait_for_function("()=>document.querySelector('.md-lr-layers')?.childElementCount===0",timeout=12000)
  assert w.locator('.md-lr-content > span:first-child').text_content()==text
 elif slug=='spine-index':
  rail=w.get_by_role('listbox');rail.press('End');last=w.get_by_role('option',selected=True).inner_text();rail.press('Home');first=w.get_by_role('option',selected=True).inner_text();assert first!=last
  click(w.get_by_role('option').last,mobile);assert w.get_by_role('option',selected=True).inner_text()==last
  if host:assert w.locator('.md-si__preview').count()==0
 elif slug=='notice-ledger':
  q=w.locator('.nl-heading');assert w.locator('.nl-sheets i').count()==2
  click(q,mobile);page.wait_for_timeout(230);assert w.locator('.nl-slot[data-visible=true]').count()==3
  click(w.locator('.nl-dismiss').last,mobile);page.wait_for_timeout(200);assert w.get_attribute('data-count')=='2'
  click(q,mobile);page.wait_for_timeout(220);assert w.locator('.nl-sheets i').count()==1
  click(q,mobile);page.wait_for_timeout(220);click(w.locator('.nl-dismiss').last,mobile);page.wait_for_timeout(200);assert w.get_attribute('data-count')=='1'
  assert q.is_disabled() and q.locator('svg').count()==0
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
 return w
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox'])
 results=[]
 for slug in names:
  if os.getenv('ONLY') and slug not in os.getenv('ONLY').split(','):continue
  for host in [False,True]:
   for width,mobile in [(1440,False),(390,True)]:
    for fmt in ['react','html']:
     ctx=b.new_context(viewport={'width':width,'height':960},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if mobile else 'no-preference');page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
     try:
      mode=1 if mobile else 0
      endpoint=(f'six-review/react.html?slug={slug}&layout={"b" if mode else "a"}' if fmt=='react' else f'six-review/{slug}-{mode}.html') if host else f'{route(slug)}/'+('index.html' if fmt=='react' else 'demo.html')
      page.goto(base+endpoint);w=page.locator(sels[slug]).first;w.wait_for()
      w.screenshot(path=str(review/f'{slug}-{host}-{width}-{fmt}-initial.png'))
      w=run(page,slug,host,mobile);w.screenshot(path=str(review/f'{slug}-{host}-{width}-{fmt}-end.png'))
      if host:
       click(page.locator('#unmount'),mobile);assert page.locator(sels[slug]).count()==0
       click(page.locator('#unmount'),mobile);page.locator(sels[slug]).first.wait_for()
      assert not errors,errors
      results.append((slug,host,width,fmt,'PASS'))
     except Exception as e:
      results.append((slug,host,width,fmt,'FAIL',str(e)));print(results[-1],flush=True)
     finally:ctx.close()
  print(slug,[r[-1] for r in results if r[0]==slug],flush=True)
 b.close()
 (review/'results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2));assert all(r[4]=='PASS' for r in results)
srv.shutdown()
