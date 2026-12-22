"""Actual desktop and mobile gestures, both builds, and gallery integration."""
import json, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip('/')+'/'
manifest=json.loads(Path('trials/dot-ten/manifest.json').read_text())
formal=[x for x in json.loads(Path('catalog.json').read_text()) if x['collection']=='dot']
names=['loom','sweep','atlas','peel','proof','rake','orbit','depth','trace','range']
shots=Path('/tmp/dot-ten-shots');shots.mkdir(exist_ok=True)
def center(loc):
 loc.scroll_into_view_if_needed();b=loc.bounding_box();return b['x']+b['width']/2,b['y']+b['height']/2
def point(loc,x,y):
 loc.scroll_into_view_if_needed();b=loc.bounding_box();return b['x']+b['width']*x,b['y']+b['height']*y
def drag(page,loc,start,end,touch):
 a=point(loc,*start);b=point(loc,*end)
 if touch:
  cdp=page.context.new_cdp_session(page)
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a[0],'y':a[1]}]})
  for i in range(1,9):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a[0]+(b[0]-a[0])*i/8,'y':a[1]+(b[1]-a[1])*i/8}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});cdp.detach()
 else:
  page.mouse.move(*a);page.mouse.down();page.mouse.move(*b,steps=8);page.mouse.up()
def click(loc,touch):loc.tap() if touch else loc.click()
def perform(page,w,name,touch):
 if name=='loom':
  plane=w.locator('.loom-plane');drag(page,plane,(.72,.5),(.5,.5),touch)
  assert w.get_attribute('data-cols')=='16'
  plane.focus();page.keyboard.press('ArrowRight');assert w.get_attribute('data-cols')=='17'
  # Every word remains inside the type stage's edges.
  assert plane.evaluate("(e)=>[...e.querySelectorAll('.loom-word')].every(w=>w.getBoundingClientRect().right<=e.getBoundingClientRect().right+2&&w.getBoundingClientRect().bottom<=e.getBoundingClientRect().bottom+2)")
 elif name=='sweep':
  field=w.locator('.sweep-field');drag(page,field,(.16,.38),(.83,.38),touch)
  assert w.get_attribute('data-selected')=='6',w.get_attribute('data-selected')
  click(w.get_by_role('button',name='Undo'),touch);assert w.get_attribute('data-selected')=='3'
  w.locator('[data-sweep-index="1"]').focus();page.keyboard.press('Space');assert w.get_attribute('data-selected')=='4'
 elif name=='atlas':
  track=w.locator('.atlas-track');drag(page,track,(.30,.5),(.9,.5),touch);assert w.get_attribute('data-active')=='3'
  track.focus();page.keyboard.press('ArrowLeft');assert w.get_attribute('data-active')=='2'
 elif name=='peel':
  sheet=w.locator('.peel-sheet');drag(page,sheet,(.5,.8),(.5,.27),touch);assert int(w.get_attribute('data-open'))>=68
  sheet.focus();page.keyboard.press('ArrowUp');assert int(w.get_attribute('data-open'))>=80
  sheet.focus();page.keyboard.press('End');assert w.get_attribute('data-open')=='100'
 elif name=='proof':
  stage=w.locator('.proof-stage');drag(page,stage,(.65,.45),(.28,.7),touch);assert int(w.get_attribute('data-x')) in range(25,32)
  click(w.get_by_role('button',name='Large lens'),touch);assert w.get_attribute('data-size')=='large'
  stage.focus();page.keyboard.press('ArrowRight');assert int(w.get_attribute('data-x'))>=30
 elif name=='rake':
  stage=w.locator('.rake-sample');drag(page,stage,(.25,.25),(.8,.7),touch);assert int(w.get_attribute('data-x')) in range(77,83)
  stage.focus();page.keyboard.press('ArrowLeft');assert int(w.get_attribute('data-x')) in range(70,77)
 elif name=='orbit':
  field=w.locator('.orbit-field');drag(page,field,(.50,.15),(.80,.68),touch)
  assert w.get_attribute('data-order')!='ABCDEF' and w.get_attribute('data-order')[2]=='A',w.get_attribute('data-order')
  w.locator('[data-node="A"]').focus();page.keyboard.press('ArrowRight');assert w.get_attribute('data-order')[3]=='A'
 elif name=='depth':
  click(w.get_by_role('button',name='04 · Release'),touch)
  page.wait_for_function("document.querySelector('.depth').dataset.chapter==='3'",timeout=4000)
  w.locator('.depth-rail').focus();page.keyboard.press('ArrowLeft')
  page.wait_for_function("document.querySelector('.depth').dataset.chapter==='2'",timeout=4000)
 elif name=='trace':
  assert w.get_attribute('data-phase')=='error'
  assert w.locator('.trace-row[data-state=done]').count()==1
  click(w.get_by_role('button',name='Transfer',exact=True),touch)
  assert w.locator('.trace-detail').is_visible()
  click(w.get_by_role('button',name='Retry Transfer'),touch)
  # Host owns task state; the React demo accepts the request, standalone HTML emits it without forging progress.
  assert w.get_attribute('data-phase') in ('error','running')
  assert w.locator('.trace-row[data-state=done]').count()==1
 elif name=='range':
  plot=w.locator('.range-plot');drag(page,plot,(.75,.55),(.87,.55),touch);assert w.get_attribute('data-range')=='12-16',w.get_attribute('data-range')
  w.get_by_role('button',name='Range end').focus();page.keyboard.press('ArrowLeft');assert w.get_attribute('data-range')=='12-15'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for mobile in (False,True):
  width=390 if mobile else 1440
  page=browser.new_page(viewport={'width':width,'height':844 if mobile else 900},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if mobile else 'no-preference')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for item,name in zip(manifest,names):
   for suffix in ('','demo.html'):
    url=base+item['slug']+'/'+suffix
    assert page.goto(url,wait_until='networkidle').status==200,url
    w=page.get_by_test_id(name);w.wait_for()
    assert page.evaluate('document.documentElement.scrollWidth')<=width+1,(name,width,page.evaluate('document.documentElement.scrollWidth'))
    assert w.bounding_box()['width']<=width
    if not suffix:w.screenshot(path=str(shots/(name+('-mobile' if mobile else '-desktop')+'-initial.png')))
    perform(page,w,name,mobile);page.wait_for_timeout(350)
    if not suffix:w.screenshot(path=str(shots/(name+('-mobile' if mobile else '-desktop')+'-final.png')))
    assert page.evaluate('document.documentElement.scrollWidth')<=width+1,(name,width,page.evaluate('document.documentElement.scrollWidth'))
    print('PASS',width,item['slug'],suffix or 'React')
  # Compatibility aliases remain playable after graduation; no duplicate entries.
  for item,name in zip(manifest,names):
   assert page.goto(base+'trials/'+item['slug']+'/',wait_until='networkidle').status==200
   page.get_by_test_id(name).wait_for()
   assert page.locator('#usage').count()==1
  # The former ten-item link is now a full alias of Dot's formal catalog.
  assert page.goto(base+'trials/dot-ten/',wait_until='networkidle').status==200
  assert page.locator('.gallery-item').count()==len(formal)
  assert page.locator('#usage').count()==0
  for item in manifest:
   page.locator('[data-category="'+item['category']+'"]').click()
   assert page.locator('.gallery-item:visible').count()==sum(x['category']==item['category'] for x in formal)
   page.locator('#work-'+item['slug']+' .gallery-demo [data-testid]').wait_for()
  page.locator('[data-category=""]').click()
  assert page.locator('.gallery-item:visible').count()==len(formal)
  assert not errors,errors
  page.close()
  print('PASS',width,'formal catalog alias and categories')
 browser.close()
