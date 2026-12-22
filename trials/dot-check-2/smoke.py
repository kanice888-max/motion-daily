from playwright.sync_api import sync_playwright
from os import environ
from sys import argv
base=argv[1].rstrip('/')+'/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for width,height in [(1280,900),(390,844),(320,820)]:
  page=b.new_page(viewport={'width':width,'height':height},has_touch=width<400,is_mobile=width<400)
  errors=[];failed=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('response',lambda r:failed.append((r.status,r.url)) if r.status>=400 and 'favicon' not in r.url else None)
  for path in ['trials/dot-check-2/','trials/dot-check-2/demo.html']:
   assert page.goto(base+path,wait_until='networkidle').status==200
   frame=page.locator('.md-frame');frame.wait_for()
   assert frame.get_attribute('data-ratio')=='16:9'
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
   assert page.get_by_role('radio',name='16:9 Wide').is_checked()
   if path.endswith('demo.html'):
    page.evaluate("window.changes=[]; document.querySelector('md-frame-shift').addEventListener('frame-change',e=>window.changes.push(e.detail.ratio))")
   crop=frame.locator('.md-frame-crop')
   def ratio_is(expected):
    page.wait_for_timeout(540)
    rect=crop.bounding_box()
    assert abs(rect['width']/rect['height']-expected)<.012,(rect,expected)
   ratio_is(16/9)
   if width==1280 and path.endswith('/') and '--screenshots' in argv:
    page.screenshot(path='/tmp/md2-wide.png')
   page.get_by_role('radio',name='16:9 Wide').focus()
   page.keyboard.press('ArrowRight')
   assert frame.get_attribute('data-ratio')=='1:1'
   ratio_is(1)
   assert '1080 × 1080' in page.get_by_role('status').inner_text()
   # Use the visible label (the native input is visually hidden).
   page.locator('.md-frame-opt').nth(2).click()
   assert frame.get_attribute('data-ratio')=='4:5'
   ratio_is(4/5)
   if width==1280 and path.endswith('/') and '--screenshots' in argv:
    page.screenshot(path='/tmp/md2-portrait.png')
   for n in [0,2,1,0,2,0]:page.locator('.md-frame-opt').nth(n).click()
   assert frame.get_attribute('data-ratio')=='16:9'
   ratio_is(16/9)
   if path.endswith('demo.html'):assert page.evaluate('window.changes')==['1:1','4:5','16:9','4:5','1:1','16:9','4:5','16:9']
   page.emulate_media(reduced_motion='reduce')
   assert crop.evaluate('e=>getComputedStyle(e).transitionDuration')=='0s'
   page.locator('.md-frame-opt').nth(2).click()
   assert frame.get_attribute('data-ratio')=='4:5'
   rect=crop.bounding_box()
   assert abs(rect['width']/rect['height']-.8)<.012
   page.emulate_media(reduced_motion='no-preference')
   print('PASS',width,path,'keyboard pointer exact ratios rapid reversal events reduced motion')
  assert not errors,errors
  assert not failed,failed
  page.close()
 page=b.new_page()
 for path in ['', 'crest/', 'crest/demo.html']:
  assert page.goto(base+path,wait_until='networkidle').status==200
  assert page.get_by_role('slider').count()==1
  print('PASS original',path or '/')
 for path in ['trials/dot-check/','trials/dot-check/demo.html']:
  assert page.goto(base+path,wait_until='networkidle').status==200
  page.get_by_role('button',name='Archive').click()
  assert page.locator('.md-tuck').get_attribute('data-archived')=='true'
  page.get_by_role('button',name='Restore').click()
  assert page.locator('.md-tuck').get_attribute('data-archived')=='false'
  print('PASS previous trial',path)
 b.close()
