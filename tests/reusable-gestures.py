"""Gesture and embed event smoke regression for the revised components."""
from playwright.sync_api import sync_playwright,expect
from pathlib import Path
import os,sys
base=sys.argv[1].rstrip('/')+'/'
shots=Path('/tmp/reuse-gestures');shots.mkdir(exist_ok=True)
def drag(page,loc,a,b,touch):
 loc.scroll_into_view_if_needed();r=loc.bounding_box();x=r['x']+r['width']*a[0];y=r['y']+r['height']*a[1];X=r['x']+r['width']*b[0];Y=r['y']+r['height']*b[1]
 if touch:
  c=page.context.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  for i in range(1,10):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+(X-x)*i/9,'y':y+(Y-y)*i/9}]})
  c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
 else:page.mouse.move(x,y);page.mouse.down();page.mouse.move(X,Y,steps=8);page.mouse.up()
items=[
 ('crest','.md-crest','.md-crest__track','crest-change',(.64,.6),(.33,.6)),
 ('tuck-card','.md-tuck','.md-tuck-card','tuck-change',(.5,.45),(.5,1.4)),
 ('frame-shift','.md-frame','.md-frame-art','frame-focus',(.5,.4),(.75,.6)),
 ('dot-paragraph-loom','.loom','.loom-plane','loom-change',(.73,.45),(.5,.45)),
 ('dot-sweep-select','.sweep','.sweep-field','sweep-change',(.16,.38),(.83,.38)),
 ('dot-rail-atlas','.atlas','.atlas-track','atlas-change',(.3,.5),(.9,.5)),
 ('dot-peel-ticket','.peel','.peel-sheet','peel-change',(.5,.85),(.5,.28)),
 ('dot-proof-lens','.proof','.proof-stage','proof-change',(.65,.45),(.29,.7)),
 ('dot-light-rake','.rake','.rake-sample','rake-change',(.25,.25),(.8,.7)),
 ('dot-orbit-order','.orbit','.orbit-field','orbit-change',(.5,.15),(.80,.68)),
 ('dot-range-echo','.echo-range','.range-plot','range-change',(.75,.55),(.88,.55))]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for touch in (False,True):
  width=390 if touch else 1440
  page=b.new_page(viewport={'width':width,'height':900},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for slug,sel,part,event,a,z in items:
   page.goto(base+slug+'/demo.html',wait_until='networkidle');w=page.locator('#demo').locator(sel)
   page.evaluate("(name)=>{window.changes=[];document.addEventListener(name,e=>window.changes.push(e.detail))}",event)
   drag(page,w.locator(part),a,z,touch)
   page.wait_for_timeout(250)
   result=page.evaluate('window.changes');assert result,(slug,touch)
   w.screenshot(path=str(shots/f'{slug}-{width}.png'))
   assert not errors,errors
   print('PASS pointer',width,slug,'event',event,flush=True)
  # True state control and real callback events: no fake progress, host explicitly supplies task progress.
  page.goto(base+'dot-trace-receipt/demo.html',wait_until='networkidle')
  page.evaluate("""()=>{window.retry=[];let w=document.querySelector('md-dot-trace-receipt');w.addEventListener('trace-retry',e=>window.retry.push(e.detail.value))}""")
  page.get_by_role('button',name='Retry Transfer').click()
  assert page.evaluate('window.retry')==['transfer']
  expect(page.locator('.trace')).to_have_attribute('data-phase','error')
  page.locator('md-dot-trace-receipt').evaluate("""e=>e.setProps({title:'Order workflow',steps:[{id:'pack',title:'Pack',state:'running',progress:40}]})""")
  expect(page.locator('.trace')).to_have_attribute('data-phase','running')
  expect(page.get_by_role('progressbar',name='Pack')).to_have_attribute('aria-valuenow','40')
  page.goto(base+'dot-depth-chronicle/demo.html',wait_until='networkidle')
  page.evaluate("""()=>{window.steps=[];document.addEventListener('milestone-change',e=>window.steps.push(e.detail.value))}""")
  page.locator('.depth-tabs button').last.click()
  expect(page.locator('.depth')).to_have_attribute('data-chapter','3')
  assert page.evaluate('window.steps.at(-1)')==3
  print('PASS controlled task state & milestones',width,flush=True)
  page.close()
 b.close()
