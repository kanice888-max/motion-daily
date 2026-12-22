from playwright.sync_api import sync_playwright
from sys import argv
from os import environ
base=argv[1].rstrip('/')+'/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)
 cdp=page.context.new_cdp_session(page)
 def drag(x,y,dx,dy):
  cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  for i in range(1,9):cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*i/8,'y':y+dy*i/8}]})
  cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 for url in ['trials/dot-check/','trials/dot-check/demo.html']:
  page.goto(base+url,wait_until='networkidle')
  w=page.locator('.md-tuck');card=w.locator('.md-tuck-card');card.scroll_into_view_if_needed()
  box=card.bounding_box();drag(box['x']+box['width']/2,box['y']+19,0,100)
  assert w.get_attribute('data-archived')=='true'
  page.wait_for_timeout(480)
  box=card.bounding_box();drag(box['x']+box['width']/2,box['y']+18,0,-100)
  assert w.get_attribute('data-archived')=='false'
  print('PASS actual touch',url)
 for url in ['trials/dot-check-2/','trials/dot-check-2/demo.html']:
  page.goto(base+url,wait_until='networkidle')
  w=page.locator('.md-frame');art=w.locator('.md-frame-art');art.scroll_into_view_if_needed()
  box=art.bounding_box();drag(box['x']+box['width']*.45,box['y']+box['height']*.4,box['width']*.3,box['height']*.15)
  assert float(w.evaluate("e=>e.style.getPropertyValue('--focus-x')").rstrip('%'))>65
  page.locator('.md-frame-opt').nth(2).tap()
  page.wait_for_function("document.querySelector('.md-frame').dataset.ratio === '4:5'",timeout=3000)
  assert w.get_attribute('data-peek')==''
  print('PASS actual touch',url)
 b.close()
