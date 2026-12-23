"""Formal promotion: link compatibility, rapid gesture, boundary/cancel, frame samples."""
from pathlib import Path
import functools,http.server,json,os,threading
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1];dist=root/'dist'
for n in ['demo.js','embed.js','demo.css','embed.css']:
 assert (dist/'chroma-loupe'/n).read_bytes()==(dist/'trials/chroma-loupe'/n).read_bytes(),n
rows=[x for x in json.loads((dist/'components.json').read_text()) if x['slug']=='chroma-loupe']
assert len(rows)==1 and not rows[0]['trial'] and rows[0]['path']=='chroma-loupe/' and rows[0]['author']=='dot'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':900});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 for path in ['chroma-loupe/index.html','chroma-loupe/demo.html','trials/chroma-loupe/index.html','trials/chroma-loupe/demo.html']:
  page.goto(base+path);page.locator('.chl-value').wait_for()
  assert page.locator('.chl-surface').is_enabled() and page.locator('.chl-value').inner_text().startswith('#')
  assert page.locator('h1').inner_text().replace('\n',' ').strip()=='Chroma Loupe'
 # Formal plain HTML independent host; exactly one event on pointerup, none on cancel.
 page.goto(base+'chroma-loupe/review-plain.html');surface=page.locator('#primary .chl-surface');surface.locator('.chl-value').wait_for()
 page.evaluate("""()=>{window.events=[];document.querySelector('#primary').addEventListener('color-change',e=>events.push(e.detail.value));window.samples=[];window.sampling=true;let prev=performance.now();const tick=t=>{samples.push(t-prev);prev=t;if(sampling)requestAnimationFrame(tick)};requestAnimationFrame(tick)}""")
 box=surface.bounding_box();x=box['x'];y=box['y'];w=box['width'];h=box['height']
 page.mouse.move(x+w*.24,y+h*.26);page.mouse.down()
 for i in range(45):
  v=.22+.54*((i%15)/14 if (i//15)%2==0 else 1-(i%15)/14)
  page.mouse.move(x+w*v,y+h*.5);page.wait_for_timeout(8)
 assert page.evaluate('events.length')==0
 page.mouse.move(x+w*.76,y+h*.63);page.mouse.up();page.wait_for_timeout(80)
 assert page.evaluate('events.length')==1
 e=page.evaluate('events[0]');assert abs(e['x']-.76)<.004 and abs(e['y']-.63)<.004
 assert surface.locator('.chl-value').inner_text()==e['hex']
 assert not surface.locator('.chl-layer').evaluate('(e)=>e.classList.contains("is-active")')
 frames=page.evaluate('()=>{sampling=false;return samples.filter(x=>x>=0).sort((a,b)=>a-b)}')
 p95=frames[max(0,int(len(frames)*.95)-1)]
 print('Normal desktop rapid reversal frames',len(frames),'p95',round(p95,1),'max',round(max(frames),1),'ms')
 # Keyboard focus visible and escape cancellation
 surface.focus();assert surface.evaluate('(e)=>getComputedStyle(e).outlineWidth')!='0px'
 page.keyboard.press('Shift+ArrowRight');page.keyboard.press('Escape')
 assert page.evaluate('events.length')==1 and surface.locator('.chl-value').inner_text()==e['hex']
 # True touch cancellation does not commit; next touch succeeds.
 ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,device_scale_factor=1)
 m=ctx.new_page();m.goto(base+'chroma-loupe/review-plain.html');s=m.locator('#primary .chl-surface');s.locator('.chl-value').wait_for()
 m.evaluate("""()=>{window.events=[];document.querySelector('#primary').addEventListener('color-change',e=>events.push(e.detail.value))}""")
 old=s.locator('.chl-value').inner_text();q=s.bounding_box();c=ctx.new_cdp_session(m)
 a={'x':q['x']+q['width']*.65,'y':q['y']+q['height']*.2}
 c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[a]})
 c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a['x']-40,'y':a['y']+44}]})
 c.send('Input.dispatchTouchEvent',{'type':'touchCancel','touchPoints':[]});m.wait_for_timeout(100)
 assert m.evaluate('events.length')==0 and s.locator('.chl-value').inner_text()==old
 m.touchscreen.tap(a['x'],a['y']);m.wait_for_timeout(80);assert m.evaluate('events.length')==1
 # Measure the documented constraints, not aesthetic deductions:
 # the fallback keeps the center visible at an unusually narrow 120px host.
 m.locator('#primary').evaluate("(e)=>e.style.width='120px'");m.wait_for_timeout(100)
 m.locator('#primary').evaluate('(e)=>e.setProps({...e.props,value:{x:.5,y:.5}})');m.wait_for_timeout(50)
 assert m.locator('#primary .chl-lens').count()==0 and m.locator('#primary .chl-value-outside').is_visible()
 m.locator('#primary').evaluate("(e)=>e.style.width='100%'");m.wait_for_timeout(100)
 import math
 points=[]
 for i in range(81):
  m.locator('#primary').evaluate('(e,p)=>e.setProps({...e.props,value:p})',{'x':.1+i*.01,'y':.55});m.wait_for_timeout(17)
  box=m.locator('#primary .chl-lens').bounding_box();points.append((box['x'],box['y']))
 print('Documented collision-avoidance relocation at 1% steps:',round(max(math.dist(a,b) for a,b in zip(points,points[1:])),1),'px; 120px fallback verified.')
 assert not errors,errors
 print('PASS: formal + old URLs, exact bundles, single official index, event count, rapid reversal, keyboard focus and Escape, true touch cancellation/recovery.')
 b.close()
srv.shutdown()
