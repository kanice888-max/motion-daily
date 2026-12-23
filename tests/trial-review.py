"""Visual/functional regression for the two redesigned trials."""
from playwright.sync_api import sync_playwright
from os import environ
from sys import argv
base=argv[1].rstrip('/')+'/'
shots='--screenshots' in argv
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for width,height in [(1280,900),(390,844),(320,820)]:
  page=b.new_page(viewport={'width':width,'height':height},has_touch=width<400,is_mobile=width<400)
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for name in ['trials/dot-check/','trials/dot-check/demo.html']:
   assert page.goto(base+name,wait_until='networkidle').status==200
   widget=page.locator('.md-tuck');paper=widget.locator('.md-tuck-card')
   paper.wait_for()
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   paper.scroll_into_view_if_needed()
   start=paper.bounding_box();outer=widget.bounding_box()
   if shots and name.endswith('/') and width==1280:widget.screenshot(path='/tmp/tuck-new-start.png')
   # Below threshold: return to the starting state; no state event.
   x,y=start['x']+start['width']/2,start['y']+20
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y+35,steps=5);page.mouse.up()
   assert widget.get_attribute('data-archived')=='false'
   page.wait_for_timeout(460)
   # Direct drag, with midpoint captured before release.
   start=paper.bounding_box();x,y=start['x']+start['width']/2,start['y']+20
   page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,y+86,steps=10)
   assert widget.get_attribute('data-dragging')=='true'
   assert widget.get_attribute('data-ready')=='true'
   move=paper.bounding_box()
   assert abs(move['width']-start['width'])<.1 and abs(move['height']-start['height'])<.1
   assert 75<move['y']-start['y']<95
   if shots and name.endswith('/') and width==1280:widget.screenshot(path='/tmp/tuck-new-drag.png')
   page.mouse.up();assert widget.get_attribute('data-archived')=='true'
   page.wait_for_timeout(500);finish=paper.bounding_box();end=widget.bounding_box()
   assert abs(finish['y']-start['y']-126)<1.5
   assert abs(finish['width']-start['width'])<.1 and abs(end['width']-outer['width'])<.1 and abs(end['height']-outer['height'])<.1
   front=widget.locator('.md-tuck-pocket-front').bounding_box()
   head=paper.locator('.md-tuck-paperhead').bounding_box()
   assert head['y']+head['height']<=front['y']+1.5,'whole header must remain visible'
   assert finish['y']+finish['height']<=front['y']+front['height']+1
   if shots and name.endswith('/') and width==1280:widget.screenshot(path='/tmp/tuck-new-archived.png')
   # Pull the visible title tab back up to restore.
   page.mouse.move(finish['x']+finish['width']/2,finish['y']+20);page.mouse.down()
   page.mouse.move(finish['x']+finish['width']/2,finish['y']-85,steps=10);page.mouse.up()
   assert widget.get_attribute('data-archived')=='false'
   page.wait_for_timeout(480)
   assert abs(paper.bounding_box()['y']-start['y'])<1.5
   paper.focus();page.keyboard.press('ArrowDown');assert widget.get_attribute('data-archived')=='true'
   page.keyboard.press('ArrowUp');assert widget.get_attribute('data-archived')=='false'
   print('PASS Tuck',width,name,'drag threshold, constant geometry, title visibility, reverse, keyboard')
  for name in ['trials/dot-check-2/','trials/dot-check-2/demo.html']:
   assert page.goto(base+name,wait_until='networkidle').status==200
   w=page.locator('.md-slots')
   w.locator('.ts-days button').last.click()
   assert w.locator('input:checked').count()==0
   w.locator('input:enabled').first.click()
   assert w.locator('input:checked').count()==1
   w.locator('input:checked').press('ArrowRight')
   assert w.locator('input:checked').input_value()=='c2'
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   print('PASS Time Slots',width,name)
  assert not errors,errors
  page.close()
 b.close()
