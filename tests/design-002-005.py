"""Real component design review: default, drag, reverse, commit, HTML and React."""
from pathlib import Path
import os,sys
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip('/')+'/'
out=Path('/tmp/design-review');out.mkdir(exist_ok=True)
def locpoint(loc,x,y):
 loc.scroll_into_view_if_needed()
 r=loc.bounding_box();return r['x']+r['width']*x,r['y']+r['height']*y
def drag(page,loc,points,touch,mid=None):
 a=[locpoint(loc,x,y) for x,y in points]
 if touch:
  cd=page.context.new_cdp_session(page)
  cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0][0],'y':a[0][1]}]})
  for i in range(1,len(a)):
   p0,p1=a[i-1],a[i]
   for k in range(1,8):
    cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':p0[0]+(p1[0]-p0[0])*k/7,'y':p0[1]+(p1[1]-p0[1])*k/7}]})
  if mid:mid()
  cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cd.detach()
 else:
  page.mouse.move(*a[0]);page.mouse.down()
  for p in a[1:]:page.mouse.move(*p,steps=8)
  if mid:mid()
  page.mouse.up()
def click(loc,touch):
 loc.tap() if touch else loc.click()
def shot(w,slug,width,state,suffix):
 if not suffix:w.screenshot(path=str(out/f'after-{slug}-{width}-{state}.png'))
def geometry(page,width):
 assert page.evaluate('document.documentElement.scrollWidth')<=width+1
def tuck(page,w,width,touch,suffix):
 paper=w.locator('.md-tuck-card');stage=w.locator('.md-tuck-stage')
 stage.scroll_into_view_if_needed();start=paper.bounding_box();p=stage.bounding_box()
 # move through threshold, reverse to short distance, then release: no commit
 drag(page,stage,[(.5,(start['y']+20-p['y'])/p['height']),(.5,(start['y']+105-p['y'])/p['height']),(.5,(start['y']+48-p['y'])/p['height'])],touch)
 assert w.get_attribute('data-archived')=='false'
 page.wait_for_timeout(480);start=paper.bounding_box()
 def mid():
  assert w.get_attribute('data-dragging')=='true'
  assert paper.bounding_box()['width']==start['width']
  shot(w,'tuck',width,'drag',suffix)
 drag(page,stage,[(.5,(start['y']+20-p['y'])/p['height']),(.5,(start['y']+110-p['y'])/p['height'])],touch,mid)
 assert w.get_attribute('data-archived')=='true'
 page.wait_for_timeout(480);end=paper.bounding_box();front=w.locator('.md-tuck-pocket-front').bounding_box();head=w.locator('.md-tuck-paperhead').bounding_box()
 assert abs(end['y']-start['y']-126)<2
 assert abs(end['width']-start['width'])<.2 and abs(end['height']-start['height'])<.2
 assert head['y']+head['height']<=front['y']+2 and end['y']+end['height']<=front['y']+front['height']+1
 shot(w,'tuck',width,'filed',suffix)
 click(w.get_by_role('button',name='Restore'),touch);assert w.get_attribute('data-archived')=='false'
 paper.focus();page.keyboard.press('ArrowDown');assert w.get_attribute('data-archived')=='true'
 page.keyboard.press('ArrowUp');assert w.get_attribute('data-archived')=='false'
def frame(page,w,width,touch,suffix):
 art=w.locator('.md-frame-art');art.scroll_into_view_if_needed()
 if not touch:
  w.locator('.md-frame-opt').nth(2).hover();assert w.get_attribute('data-peek')=='4:5' and w.get_attribute('data-ratio')=='16:9'
  shot(w,'frame',width,'peek',suffix)
 def mid():
  assert w.get_attribute('data-dragging')=='true';shot(w,'frame',width,'drag',suffix)
 drag(page,art,[(.52,.40),(.92,.45),(.84,.62)],touch,mid)
 x=w.evaluate("e=>e.style.getPropertyValue('--focus-x')")
 assert float(x.strip('%'))>80
 click(w.locator('.md-frame-opt').nth(2),touch);assert w.get_attribute('data-ratio')=='4:5'
 assert w.evaluate("e=>e.style.getPropertyValue('--focus-x')")==x
 page.wait_for_timeout(480);crop=w.locator('.md-frame-crop').bounding_box();a=art.bounding_box()
 assert abs(crop['width']/crop['height']-.8)<.015 and crop['x']>=a['x']-1 and crop['x']+crop['width']<=a['x']+a['width']+1
 shot(w,'frame',width,'portrait',suffix)
 click(w.get_by_role('button',name='Reset focus'),touch);assert w.evaluate("e=>e.style.getPropertyValue('--focus-x')")=='52%'
 art.focus();page.keyboard.press('ArrowLeft');assert w.evaluate("e=>e.style.getPropertyValue('--focus-x')")=='50%'
def loom(page,w,width,touch,suffix):
 plane=w.get_by_role('slider',name='Column width')
 def safe():
  assert plane.evaluate("""e=>{const r=[...e.querySelectorAll('.loom-word')].map(x=>x.getBoundingClientRect()),b=e.getBoundingClientRect();return r.every((a,i)=>a.left>=b.left-1&&a.right<=b.right+1.5&&a.bottom<=b.bottom+1.5&&r.slice(i+1).every(c=>Math.min(a.right,c.right)-Math.max(a.left,c.left)<1||Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)<1))}""")
 def mid():
  safe();shot(w,'loom',width,'drag',suffix)
 drag(page,plane,[(.72,.35),(.43,.35),(.5,.35)],touch,mid);assert w.get_attribute('data-cols')=='16'
 click(w.get_by_role('button',name='Justify'),touch);assert w.get_attribute('data-justify')=='true'
 page.wait_for_timeout(320);safe();shot(w,'loom',width,'justify',suffix)
 click(w.get_by_role('button',name='Measure'),touch);assert w.get_attribute('data-measure')=='true'
 shot(w,'loom',width,'measure',suffix)
 plane.press('Home');assert w.get_attribute('data-cols')=='12';page.wait_for_timeout(240);safe()
 plane.press('End');assert w.get_attribute('data-cols')=='32';page.wait_for_timeout(240);safe()
 click(w.get_by_role('button',name='Reset'),touch);assert w.get_attribute('data-cols')=='23' and w.get_attribute('data-measure')=='false'
def sweep(page,w,width,touch,suffix):
 field=w.locator('.sweep-field')
 def mid():
  assert w.get_attribute('data-stroke')=='add' and w.get_attribute('data-selected')=='6'
  assert field.locator('svg.sweep-trail').count()==1
  shot(w,'sweep',width,'add',suffix)
 drag(page,field,[(.16,.38),(.83,.38)],touch,mid);assert w.get_attribute('data-selected')=='6'
 click(w.get_by_role('button',name='Undo'),touch);assert w.get_attribute('data-selected')=='3'
 drag(page,field,[(.16,.12),(.83,.12)],touch,lambda:shot(w,'sweep',width,'remove',suffix));assert w.get_attribute('data-selected')=='1'
 click(w.get_by_role('button',name='Undo'),touch);assert w.get_attribute('data-selected')=='3'
 w.get_by_role('button',name='Motion').focus();page.keyboard.press('Space');assert w.get_attribute('data-selected')=='4'
 if not touch:
  a=locpoint(field,.16,.38);b=locpoint(field,.83,.38);page.mouse.move(*a);page.mouse.down();page.mouse.move(*b,steps=5);field.dispatch_event('pointercancel',{'pointerId':1,'pointerType':'mouse'});page.mouse.up();assert w.get_attribute('data-selected')=='4'
items=[('tuck-card','.md-tuck','tuck',tuck),('frame-shift','.md-frame','frame',frame),('dot-paragraph-loom','.loom','loom',loom),('dot-sweep-select','.sweep','sweep',sweep)]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,800)]:
  touch=width<400
  page=b.new_page(viewport={'width':width,'height':height},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for slug,sel,name,run in items:
   for suffix in ('','demo.html'):
    r=page.goto(base+slug+'/'+suffix,wait_until='networkidle');assert r.status==200
    w=page.locator(sel);w.wait_for();geometry(page,width)
    shot(w,name,width,'default',suffix)
    run(page,w,width,touch,suffix);geometry(page,width)
    # Outer theme must not recolor the actual component.
    before=w.evaluate("e=>getComputedStyle(e).color")
    page.locator('#theme-toggle').click()
    assert w.evaluate("e=>getComputedStyle(e).color")==before
    page.locator('#theme-toggle').click()
    print('PASS',width,slug,suffix or 'React')
  assert not errors,errors;page.close()
 b.close()
