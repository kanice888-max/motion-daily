from playwright.sync_api import sync_playwright
from sys import argv
from os import environ
base = argv[1].rstrip('/')+'/'
screenshot = '--screenshots' in argv
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'))
 for width,height in [(1280,900),(390,844),(320,820)]:
  page=b.new_page(viewport={'width':width,'height':height})
  errors=[]
  failed=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('response',lambda r: failed.append((r.status,r.url)) if r.status>=400 and 'favicon' not in r.url else None)
  for name in ['trials/dot-check/','trials/dot-check/demo.html']:
   r=page.goto(base+name,wait_until='networkidle')
   assert r.status==200,name
   card=page.locator('.md-tuck')
   card.wait_for()
   assert card.get_attribute('data-archived')=='false'
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(width,name)
   button=page.get_by_role('button',name='Archive')
   if name.endswith('demo.html'):
    page.evaluate("window.tuckEvents=[]; document.querySelector('md-tuck-card').addEventListener('tuck-change',e=>window.tuckEvents.push(e.detail.archived))")
   if screenshot and width==1280 and name.endswith('/'):
    page.screenshot(path='/tmp/md-dot-open.png')
   start=card.locator('.md-tuck-card').evaluate("e=>getComputedStyle(e).transform")
   button.focus()
   page.keyboard.press('Enter')
   assert card.get_attribute('data-archived')=='true'
   page.wait_for_timeout(700)
   end=card.locator('.md-tuck-card').evaluate("e=>getComputedStyle(e).transform")
   assert start!=end
   assert card.locator('.md-tuck-card').bounding_box()['y']+card.locator('.md-tuck-card').bounding_box()['height'] <= card.locator('.md-tuck-pocket-front').bounding_box()['y']+card.locator('.md-tuck-pocket-front').bounding_box()['height'] + 1, 'archived card must not protrude below the pocket'
   assert page.get_by_role('status').inner_text().startswith('Note tucked')
   if screenshot and width==1280 and name.endswith('/'):
    page.screenshot(path='/tmp/md-dot-archived.png')
   page.keyboard.press('Space')
   assert card.get_attribute('data-archived')=='false'
   for i in range(6):
    page.locator('.md-tuck button').click()
   assert card.get_attribute('data-archived')=='false'
   if name.endswith('demo.html'): assert page.evaluate("window.tuckEvents") == [True,False]*4
   page.emulate_media(reduced_motion='reduce')
   assert card.locator('.md-tuck-card').evaluate("e=>getComputedStyle(e).transitionDuration")=='0s'
   page.emulate_media(reduced_motion='no-preference')
   print('PASS',width,name,'mouse keyboard reversal reduced-motion no overflow')
  assert not errors,errors
  assert not failed,failed
  page.close()
 page=b.new_page()
 for url in ['', 'crest/', 'crest/demo.html']:
  r=page.goto(base+url,wait_until='networkidle')
  assert r.status==200 and page.get_by_role('slider').count()==1,url
  print('PASS original',url or '/')
 b.close()
