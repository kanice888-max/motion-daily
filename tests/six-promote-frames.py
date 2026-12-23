"""Supplementary animation, narrow-sizing, and real theme checks for formal review."""
from pathlib import Path
import http.server,threading,functools,os,json,math
from playwright.sync_api import sync_playwright
d=Path(__file__).resolve().parents[1]/'dist'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(d)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/six-review/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox'])
 for slug in ['ink-register','scroll-shutter','pulse-stamp','line-reveal','spine-index','notice-ledger']:
  page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+slug+'-0.html');tag=page.locator('md-'+slug);tag.wait_for();page.wait_for_timeout(600)
  page.evaluate("""()=>{window.frames=[];let old=performance.now();window.running=true;function mark(t){frames.push(t-old);old=t;if(running)requestAnimationFrame(mark)}requestAnimationFrame(mark)}""")
  for i in range(12):
   if slug=='ink-register':tag.evaluate('(e,n)=>e.setProps({...e.props,offset:n})',24 if i%2 else 0)
   elif slug=='scroll-shutter':tag.evaluate('(e,n)=>e.setProps({progress:n})',100 if i%2 else 0)
   elif slug=='pulse-stamp':tag.evaluate('(e,n)=>e.setProps({status:n%3===0?"success":n%3===1?"working":"error",progress:30+n})',i)
   elif slug=='line-reveal':tag.evaluate('(e,n)=>e.setAttribute("data-props",JSON.stringify({text:"Real lines change together",duration:250+n*10,delay:20}))',i)
   elif slug=='spine-index':tag.get_by_role('listbox').press('End' if i%2 else 'Home')
   else:tag.locator('.nl-heading').click()
   page.wait_for_timeout(35)
  page.wait_for_timeout(600)
  frames=page.evaluate('()=>{running=false;return frames.filter(x=>x>=0).sort((a,b)=>a-b)}')
  print(slug,'frames',len(frames),'P95',round(frames[int(.95*(len(frames)-1))],1),'max',round(max(frames),1),flush=True)
  if slug=='line-reveal':
   # One finite animation: offscreen suspension and resumption, no timer left after end.
   tag.evaluate('(e)=>{e.setAttribute("data-props",JSON.stringify({text:"Offscreen animation test",duration:1200})); const spacer=document.createElement("div");spacer.style.height="1800px";e.parentNode.insertBefore(spacer,e);e.style.display="block"}')
   page.wait_for_timeout(180)
   assert tag.locator('.md-lr-layers').evaluate("e=>e.childElementCount>0 && e.getAnimations({subtree:true}).some(a=>a.playState==='paused')")
   tag.scroll_into_view_if_needed();page.wait_for_timeout(1500);assert tag.locator('.md-lr-layers').evaluate('e=>e.childElementCount===0')
  # Narrow host and explicit consumer theme values, no private selector override.
  if slug=='pulse-stamp':
   tag.evaluate("(e)=>{e.style.setProperty('--md-stamp-size','48px');e.style.setProperty('--md-accent','#aabbff');e.setProps({status:'working',progress:100})}")
   page.wait_for_timeout(320)
   assert round(tag.locator('.md-pulse-stamp').bounding_box()['width'])==48
   assert tag.locator('.ps-seal').evaluate('e=>getComputedStyle(e).color')=='rgb(170, 187, 255)'
   print('pulse 48px center',tag.locator('.ps-center').evaluate('e=>({width:e.clientWidth,scroll:e.scrollWidth})'))
  elif slug=='scroll-shutter':
   tag.evaluate("(e)=>{e.style.width='120px';e.style.setProperty('--md-accent','#e9b95b');e.setProps({progress:49})}")
   page.wait_for_timeout(200);assert tag.locator('.md-scroll-shutter').evaluate("e=>getComputedStyle(e).getPropertyValue('--ss-accent').trim()")=='#e9b95b';assert tag.locator('[role=progressbar]').get_attribute('aria-valuenow')=='49'
  elif slug=='ink-register':
   tag.evaluate("(e)=>{e.style.width='120px';e.style.fontSize='24px';e.setProps({text:'OFFSET 墨色',offset:24})}");page.wait_for_timeout(450);print('ink 120px outer ink spill',tag.evaluate("e=>{let r=e.getBoundingClientRect(),t=e.querySelector('.ir-under').getBoundingClientRect();return Math.round(t.right-r.right)}"))
  elif slug=='notice-ledger':
   tag.evaluate("(e)=>{e.style.width='120px';e.items=[{id:'a',title:'这是很长的文字且必须显示',description:'long words and state',time:'Yesterday',tone:'warning'}]}")
   page.wait_for_timeout(150);assert tag.locator('.nl-title').evaluate('e=>e.clientWidth>0')
   print('notice 120px title width',tag.locator('.nl-title').evaluate('e=>e.clientWidth'))
  elif slug=='spine-index':
   tag.evaluate("(e)=>{e.style.width='120px';e.items=[{id:'a',label:'这是非常长的中文标签',weight:10000,meta:'10000 items'},{id:'b',label:'Second heading',weight:1,meta:'999999 words'}];e.value='a'}")
   page.wait_for_timeout(150);assert tag.get_by_role('option',selected=True).inner_text().startswith('这是')
   print('spine 120px title width',tag.locator('.md-si__label').first.evaluate('e=>e.clientWidth'))
  assert not errors,errors;page.close()
 b.close()
srv.shutdown()
