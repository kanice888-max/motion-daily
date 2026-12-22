"""Regression for the three selected refinements."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip('/')+'/'
shots=Path('/tmp/dot-polish-shots');shots.mkdir(exist_ok=True)
def coords(loc,x,y):
 loc.scroll_into_view_if_needed();r=loc.bounding_box();return r['x']+r['width']*x,r['y']+r['height']*y
def drag(page,loc,start,end,mid=None,touch=False):
 a=coords(loc,*start);b=coords(loc,*end)
 if touch:
  cdp=page.context.new_cdp_session(page);cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]})
  for i in range(1,9):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a[0]+(b[0]-a[0])*i/8,'y':a[1]+(b[1]-a[1])*i/8}]})
  if mid:mid()
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach()
 else:
  page.mouse.move(*a);page.mouse.down();page.mouse.move(*b,steps=8)
  if mid:mid()
  page.mouse.up()
def click(loc,touch):loc.tap() if touch else loc.click()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for touch in (False,True):
  width=390 if touch else 1440
  page=b.new_page(viewport={'width':width,'height':844 if touch else 920},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for suffix in ('','demo.html'):
   page.goto(base+'dot-paragraph-loom/'+suffix,wait_until='networkidle')
   w=page.get_by_test_id('loom');plane=w.get_by_role('slider',name='Column width')
   w.screenshot(path=str(shots/f'loom-{width}-start.png'))
   def no_collisions():
    assert plane.evaluate("""e=>{const r=[...e.querySelectorAll('.loom-word')].map(x=>x.getBoundingClientRect());return r.every((a,i)=>r.slice(i+1).every(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)<1||Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)<1))}""")
   def loom_drag():
    no_collisions()
    w.screenshot(path=str(shots/f'loom-{width}-drag.png'))
   drag(page,plane,(.72,.45),(.50,.45),loom_drag,touch)
   assert w.get_attribute('data-cols')=='16'
   before=w.locator('.loom-word').evaluate_all("a=>a.map(e=>e.style.getPropertyValue('--x'))")
   click(w.get_by_role('button',name='Justify'),touch)
   assert w.get_attribute('data-justify')=='true'
   after=w.locator('.loom-word').evaluate_all("a=>a.map(e=>e.style.getPropertyValue('--x'))")
   assert before!=after
   page.wait_for_timeout(350)
   assert plane.evaluate("(e)=>[...e.querySelectorAll('.loom-word')].every(w=>w.getBoundingClientRect().right<=e.getBoundingClientRect().right+2&&w.getBoundingClientRect().bottom<=e.getBoundingClientRect().bottom+2)")
   w.screenshot(path=str(shots/f'loom-{width}-justify.png'))
   click(w.get_by_role('button',name='Rag'),touch)
   assert w.get_attribute('data-justify')=='false'
   plane.press('Home'); assert w.get_attribute('data-cols')=='12'
   plane.press('End'); assert w.get_attribute('data-cols')=='32'
   click(w.get_by_role('button',name='Reset'),touch);assert w.get_attribute('data-cols')=='23'
   assert page.evaluate('document.documentElement.scrollWidth')<=width+1
   print('PASS Loom',width,suffix or 'React','rag/justify, resize, restore')
   page.goto(base+'dot-sweep-select/'+suffix,wait_until='networkidle')
   w=page.get_by_test_id('sweep');field=w.locator('.sweep-field')
   w.screenshot(path=str(shots/f'sweep-{width}-start.png'))
   def added():
    assert w.get_attribute('data-stroke')=='add'
    assert field.locator('.sweep-trail polyline').count()==1
    assert w.get_attribute('data-selected')=='6'
    w.screenshot(path=str(shots/f'sweep-{width}-add.png'))
   drag(page,field,(.16,.38),(.83,.38),added,touch)
   assert w.get_attribute('data-stroke')=='idle';assert w.get_attribute('data-selected')=='6'
   click(w.get_by_role('button',name='Undo'),touch);assert w.get_attribute('data-selected')=='3'
   def removed():
    assert w.get_attribute('data-stroke')=='remove'
    assert w.get_attribute('data-selected')=='1'
    w.screenshot(path=str(shots/f'sweep-{width}-remove.png'))
   drag(page,field,(.16,.12),(.83,.12),removed,touch)
   assert w.get_attribute('data-selected')=='1'
   click(w.get_by_role('button',name='Undo'),touch);assert w.get_attribute('data-selected')=='3'
   if not touch:
    a=coords(field,.16,.38);z=coords(field,.83,.38)
    page.mouse.move(*a);page.mouse.down();page.mouse.move(*z,steps=5)
    assert w.get_attribute('data-selected')=='6'
    field.dispatch_event('pointercancel',{'pointerId':1,'pointerType':'mouse'})
    page.mouse.up();assert w.get_attribute('data-selected')=='3'
   assert page.evaluate('document.documentElement.scrollWidth')<=width+1
   print('PASS Sweep',width,suffix or 'React','add/remove, trail, undo, cancellation')
   page.goto(base+'dot-light-rake/'+suffix,wait_until='networkidle')
   w=page.get_by_test_id('rake');stage=w.locator('.rake-sample')
   w.screenshot(path=str(shots/f'rake-{width}-start.png'))
   drag(page,stage,(.25,.25),(.8,.7),lambda:w.screenshot(path=str(shots/f'rake-{width}-drag.png')),touch)
   assert int(w.get_attribute('data-x')) in range(77,83)
   def transforms():return stage.locator('g').evaluate_all("a=>a.map(g=>[g.children[0].getAttribute('transform'),g.children[1].getAttribute('transform'),g.children[0].getAttribute('opacity')])")
   raised=transforms();assert len(set(v[0] for v in raised))>20 and len(set(v[2] for v in raised))>20
   click(w.get_by_role('button',name='Recessed'),touch)
   assert w.get_attribute('data-depth')=='recessed'
   recessed=transforms()
   assert all(r[0]==s[1] and r[1]==s[0] for r,s in zip(raised,recessed))
   w.screenshot(path=str(shots/f'rake-{width}-recessed.png'))
   click(w.get_by_role('button',name='Reset light'),touch)
   assert w.get_attribute('data-depth')=='raised' and w.get_attribute('data-x')=='25'
   assert page.evaluate('document.documentElement.scrollWidth')<=width+1
   print('PASS Rake',width,suffix or 'React','local distance/direction, raised/recessed, reset')
  assert not errors,errors
  page.close()
 b.close()
