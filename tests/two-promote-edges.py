"""Additional formal edge and animation checks, using actual embed exports."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import functools,http.server,threading,os,json
root=Path(__file__).resolve().parents[1];dist=root/'dist';fd=dist/'two-host';fd.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=srv.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox'])
 for slug in ['hinge-nav','margin-note']:
  for w in [1440,390]:
   pg=b.new_page(viewport={'width':w,'height':960});errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
   pg.goto(base+slug+'/demo.html');tag=pg.locator('md-'+slug);d=tag.locator('.md-'+slug);d.wait_for()
   pg.evaluate('''()=>{window.frames=[];let st=performance.now(),prev=st;function raf(now){if(now-st>1400)return;window.frames.push(now-prev);prev=now;requestAnimationFrame(raf)}requestAnimationFrame(raf)}''')
   btn=d.locator('button').first
   for _ in range(7):
    btn.click();pg.wait_for_timeout(75)
   pg.wait_for_timeout(900)
   f=sorted(pg.evaluate('window.frames'));p95=f[int(.95*(len(f)-1))];print(slug,w,'frames',len(f),'p95',round(p95,1),'max',round(max(f),1),flush=True)
   assert p95<34
   tag.evaluate("e=>{e.style.display='block';e.style.width='120px';e.style.maxWidth='100%'}")
   if slug=='hinge-nav':
    tag.evaluate('''e=>e.setProps({label:'Menu',defaultOpen:true,items:Array.from({length:40},(_,i)=>({id:String(i),label:'特别长的导航条目名称 '+i,href:i===1?'#usage':undefined,disabled:i===2})),value:'1'},true)''')
    pg.wait_for_timeout(400);assert d.locator('.hn-trigger').inner_text().endswith('1')
    assert d.locator('.hn-list').evaluate('e=>e.scrollHeight>e.clientHeight')
    d.locator('.hn-list a').first.click();pg.wait_for_timeout(400);assert pg.url.endswith('#usage') and d.locator('.hn-trigger').get_attribute('aria-expanded')=='false'
    tag.evaluate('''e=>e.setProps({items:[{id:'x',label:'Disabled',disabled:true}],defaultOpen:true,defaultValue:'missing'},true)''')
    pg.wait_for_timeout(400);assert d.locator('.hn-trigger').inner_text()=='Menu' and d.locator('.hn-list button').is_disabled()
   else:
    tag.evaluate('''e=>e.setProps({title:'长标题测试',text:'主文不能遮住。',note:'超长批注内容测试。'.repeat(50),defaultOpen:false},true)''')
    pg.wait_for_timeout(350);closed=d.bounding_box()['height'];assert closed<500,closed
    btn.click();pg.wait_for_timeout(450);assert d.locator('.mn-paper p').evaluate('e=>e.scrollHeight===e.clientHeight')
    btn.click();pg.wait_for_timeout(450);assert abs(d.bounding_box()['height']-closed)<2
   # Two separate same-source elements, distinct aria-controls IDs and independent state.
   tag.evaluate('''(e)=>{let z=document.createElement(e.tagName.toLowerCase());z.id='second';z.setAttribute('data-props',e.getAttribute('data-props')||'{}');e.parentNode.append(z)}''')
   pg.locator('#second > *').wait_for();ids=pg.locator('[aria-controls]').evaluate_all('xs=>xs.map(x=>x.getAttribute("aria-controls")).filter(x=>x&&x.startsWith("«"))')
   allids=pg.locator('[id]').evaluate_all('xs=>xs.map(x=>x.id)');assert len(allids)==len(set(allids)),allids
   pg.locator('#second').evaluate('e=>e.remove()');assert tag.count()==1
   assert pg.evaluate('document.documentElement.scrollWidth<=innerWidth+1');assert not errors,errors
   pg.close()
 b.close()
