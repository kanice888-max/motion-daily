"""Design review for Crest and 006–013, with both actual entrances and independent hosts."""
from pathlib import Path
import os,sys,json
from playwright.sync_api import sync_playwright
# Reuse the established pointer/touch and component-state assertions.
source=Path('tests/dot-ten-smoke.py').read_text().split('with sync_playwright() as p:')[0]
exec(source)
items=[('crest','md-crest','.md-crest','crest')]+[(x['slug'],x['element'].split('>')[0][1:],'[data-testid="'+name+'"]',name) for x,name in zip(manifest,names) if name not in ('loom','sweep')]
shots=Path('/tmp/rest-review');shots.mkdir(exist_ok=True)
def crest(page,w,touch):
 slider=w.get_by_role('slider')
 slider.focus();slider.press('Home');assert slider.input_value()=='0'
 slider.press('End');assert slider.input_value()=='100'
 drag(page,w.locator('.md-crest__track'),(.75,.5),(.32,.5),touch)
 assert 25<=int(slider.input_value())<=40,slider.input_value()
 slider.press('ArrowRight')
 assert int(slider.input_value())>=26
def exercise(page,w,name,touch):
 if name=='crest':crest(page,w,touch)
 else:perform(page,w,name,touch)
 if name=='rake':
  click(w.get_by_role('button',name='Recessed'),touch);assert w.get_attribute('data-depth')=='recessed'
  click(w.get_by_role('button',name='Reset light'),touch);assert w.get_attribute('data-depth')=='raised'
 if name=='peel':
  click(w.get_by_role('button',name='Fold'),touch);assert w.get_attribute('data-open')=='0'
 if name=='trace':
  click(w.get_by_role('button',name='Run again'),touch);assert w.get_attribute('data-phase')=='running'
  click(w.get_by_role('button',name='Pause'),touch);assert w.get_attribute('data-phase')=='paused'
  click(w.get_by_role('button',name='Reset'),touch);assert w.get_attribute('data-phase')=='idle'
def safe(page,w,width):
 assert page.evaluate('document.documentElement.scrollWidth')<=width+1
 r=w.bounding_box();assert r['width']<=width+1
 errors=w.evaluate("""e=>[...e.querySelectorAll('button')].filter(x=>x.getBoundingClientRect().width>0&&x.getBoundingClientRect().height>0).filter(x=>{let a=x.getBoundingClientRect(),b=e.getBoundingClientRect();return a.left<b.left-4||a.right>b.right+4}).map(x=>x.textContent)""")
 assert not errors,errors
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for width,touch in ((1440,False),(390,True),(320,True)):
  page=browser.new_page(viewport={'width':width,'height':900},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
  for slug,tag,sel,name in items:
   for suffix in ('','demo.html'):
    assert page.goto(base+slug+'/'+suffix,wait_until='networkidle').status==200
    w=page.locator(sel).first;w.wait_for();safe(page,w,width)
    if not suffix:w.screenshot(path=str(shots/f'{name}-{width}-start.png'))
    exercise(page,w,name,touch)
    page.wait_for_timeout(350);safe(page,w,width)
    if not suffix:w.screenshot(path=str(shots/f'{name}-{width}-end.png'))
    print('PASS',width,slug,suffix or 'React',flush=True)
   assert not errs,errs
  page.close()
 # A real unstyled external page importing each embed independently.
 dest=Path('dist/review-rest-host.html')
 dest.write_text('<!doctype html><meta name="viewport" content="width=device-width"><style>body{background:#e8e8e5;font:16px Arial;margin:12px}.host{max-width:100%;margin:20px auto}h1{color:purple}</style><h1>Host text</h1>'+''.join(f'<link rel="stylesheet" href="{slug}/embed.css"><script defer src="{slug}/embed.js"></script><div class="host"><{tag}></{tag}></div>' for slug,tag,_,_ in items))
 try:
  page=browser.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce')
  page.goto(base+'review-rest-host.html',wait_until='networkidle')
  assert page.locator('h1').evaluate('e=>getComputedStyle(e).color')=='rgb(128, 0, 128)'
  for width in (560,390,320,260):
   page.locator('.host').evaluate_all('(els,w)=>els.forEach(e=>e.style.width=w+"px")',width)
   page.wait_for_timeout(100)
   for slug,tag,sel,name in items:
    w=page.locator(sel).first;host=w.locator('xpath=ancestor::div[contains(@class,"host")]')
    assert host.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(width,name,host.evaluate('e=>[e.scrollWidth,e.clientWidth]'))
    assert w.bounding_box()['width']<=width+1,(width,name)
    if width in (560,260):w.screenshot(path=str(shots/f'{name}-host-{width}.png'))
   print('PASS independent hosts',width,flush=True)
 finally:dest.unlink(missing_ok=True)
 # All 13 remain visible; dark mode must not alter component-local palette.
 page=browser.new_page(viewport={'width':1440,'height':900})
 assert page.goto(base+'docs/',wait_until='networkidle').status==200
 assert page.locator('.gallery-item').count()==len(formal)
 for slug,tag,sel,name in items:
  card=page.locator('#work-'+slug);card.scroll_into_view_if_needed()
  w=card.locator(sel);w.wait_for();w.scroll_into_view_if_needed()
  before=w.evaluate('e=>getComputedStyle(e).backgroundColor')
  page.locator('#theme-toggle').click()
  assert w.evaluate('e=>getComputedStyle(e).backgroundColor')==before
  w.screenshot(path=str(shots/f'{name}-dark.png'))
  page.locator('#theme-toggle').click()
 print('PASS gallery dark and all formal items',flush=True)
 browser.close()
