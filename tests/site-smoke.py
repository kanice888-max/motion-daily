"""End-to-end verification of the shared shell with real Chromium."""
from playwright.sync_api import sync_playwright
from os import environ
from sys import argv
import re,json
from pathlib import Path
trial_ids={item["slug"] for item in json.loads(Path("trials.json").read_text(encoding="utf8")) if item.get("collection","dot")=="dot" and not item.get("batch")}
base=argv[1].rstrip('/')+'/'
paths=['crest/','crest/demo.html','tuck-card/','tuck-card/demo.html','frame-shift/','frame-shift/demo.html','trials/dot-check/','trials/dot-check/demo.html','trials/dot-check-2/','trials/dot-check-2/demo.html']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for width,height in [(1440,900),(1024,768),(390,844),(320,820)]:
  page=b.new_page(viewport={'width':width,'height':height})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for path in paths:
   assert page.goto(base+path,wait_until='networkidle').status==200,path
   assert page.locator('.site-hero').count()==1
   if not path.endswith('demo.html'):
    assert re.search(r'site\.[a-f0-9]{16}\.css$',page.locator('link[rel=stylesheet]').first.get_attribute('href'))
    assert re.search(r'site\.[a-f0-9]{16}\.js$',page.locator('script[src]').last.get_attribute('src'))
    assert page.locator('.site-layout').evaluate('e=>getComputedStyle(e).display')==('grid' if width>760 else 'block')
   assert page.locator('.category-tab').count()==11
   assert page.locator('.archive-item,.gallery-item').count()==0
   assert page.locator('#usage').count()==1
   assert set(page.locator('.trial-link').evaluate_all("links=>links.map(a=>a.pathname.split('/').at(-2))"))==trial_ids
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,path,page.evaluate('document.documentElement.scrollWidth'))
   component=page.locator('#demo').locator('.md-crest,.md-tuck,.md-slots')
   component.wait_for()
   bg=component.evaluate('e=>getComputedStyle(e).backgroundColor')
   if path.startswith(('frame-shift','trials/dot-check-2')):
    assert bg=='rgb(255, 255, 255)'
   else:
    assert bg in ['rgb(25, 62, 205)','rgba(0, 0, 0, 0)'],(path,bg)
   surface=component.locator('.md-tuck-pocket-front,.ts-summary')
   surface_bg=surface.evaluate('e=>getComputedStyle(e).backgroundImage+getComputedStyle(e).backgroundColor') if surface.count() else None
   initial=page.locator('html').get_attribute('data-theme')
   page.locator('#theme-toggle').click()
   changed=page.locator('html').get_attribute('data-theme')
   assert initial!=changed
   assert component.evaluate('e=>getComputedStyle(e).backgroundColor')==bg
   if surface_bg is not None: assert surface.evaluate('e=>getComputedStyle(e).backgroundImage+getComputedStyle(e).backgroundColor')==surface_bg
   if width==1440 and path=='' and '--screenshots' in argv:
    page.screenshot(path='/tmp/md-layout-'+changed+'.png',full_page=True)
   page.reload(wait_until='networkidle')
   assert page.locator('html').get_attribute('data-theme')==changed
   page.locator('#theme-toggle').click()
   assert page.locator('html').get_attribute('data-theme')==initial
   if width==1440 and path=='' and '--screenshots' in argv:
    page.screenshot(path='/tmp/md-layout-'+initial+'.png',full_page=True)
   if width==390 and path=='' and '--screenshots' in argv:
    page.screenshot(path='/tmp/md-layout-phone.png',full_page=True)
   if path.startswith('crest'):
    slider=page.get_by_role('slider')
    slider.focus();page.keyboard.press('ArrowRight')
    assert slider.input_value()=='65'
    if path.endswith('demo.html'):
     page.locator('[data-component-title]').fill('Contrast')
     assert page.get_by_role('slider',name='Contrast').count()==1
   elif not path or path.startswith(('frame-shift','trials/dot-check-2')):
    component.locator('input:enabled').last.click()
    assert component.locator('input:checked').input_value()=='a5'
   else:
    page.get_by_role('button',name='Archive').click()
    assert component.get_attribute('data-archived')=='true'
    page.get_by_role('button',name='Restore').click()
    assert component.get_attribute('data-archived')=='false'
   if path:
    page.locator('[data-code=html]').click()
    assert page.locator('[data-code-panel=html]').is_visible()
    assert page.locator('[data-code-panel=react]').is_hidden()
   assert '?category=media#archive' in page.locator('.category-tab').nth(5).get_attribute('href')
   print('PASS',width,path or '/', 'theme, category, component, layout')
  assert not errors,errors
  page.close()
 b.close()
