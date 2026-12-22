"""Verify independent collections and cross-page theme state."""
from playwright.sync_api import sync_playwright
from os import environ
from sys import argv
base=argv[1].rstrip('/')+'/'

with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,820)]:
  page=b.new_page(viewport={'width':width,'height':height})
  errors=[]
  page.on('pageerror',lambda e:errors.append(str(e)))
  assert page.goto(base,wait_until='networkidle').status==200
  tabs=page.locator('.collection-tab')
  assert tabs.count()==2
  assert tabs.nth(0).get_attribute('aria-current')=='page'
  assert tabs.nth(1).get_attribute('aria-current') is None
  assert page.locator('.archive-item').count()==3
  assert page.locator('.trial-link').count()==0
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('#theme-toggle').click()
  assert page.locator('html').get_attribute('data-theme')=='dark'
  if width==1440 and '--screenshots' in argv:page.screenshot(path='/tmp/md-muse-dot.png',full_page=True)
  tabs.nth(1).click()
  page.wait_for_url('**/muse/')
  assert tabs.nth(1).get_attribute('aria-current')=='page'
  assert page.locator('html').get_attribute('data-theme')=='dark'
  assert page.locator('.trial-link').count()==0
  assert page.locator('.archive-item').count()==2
  assert not page.locator('#archive-empty').is_visible()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('[data-category=media]').click()
  assert page.locator('#archive-empty').is_visible()
  page.locator('[data-category=inputs]').click()
  assert page.locator('#archive-count').inner_text()=='1'
  page.locator('#theme-toggle').click()
  assert page.locator('html').get_attribute('data-theme')=='light'
  if width==1440 and '--screenshots' in argv:page.screenshot(path='/tmp/md-muse-empty.png',full_page=True)
  page.locator('.archive-item:visible').click()
  page.wait_for_url('**/muse-gear-dial/')
  assert tabs.nth(1).get_attribute('aria-current')=='page'
  dial=page.get_by_role('slider')
  dial.focus()
  page.keyboard.press('End')
  assert dial.get_attribute('aria-valuenow')=='100'
  page.get_by_role('link',name='HTML 演示 ↗').click()
  page.wait_for_url('**/muse-gear-dial/demo.html')
  assert tabs.nth(1).get_attribute('aria-current')=='page'
  dial=page.get_by_role('slider')
  dial.focus()
  page.keyboard.press('Home')
  assert dial.get_attribute('aria-valuenow')=='0'
  page.goto(base+'trials/muse-gear-dial/demo.html',wait_until='networkidle')
  assert tabs.nth(1).get_attribute('aria-current')=='page'
  assert page.get_by_role('slider').count()==1
  page.goto(base+'muse-tether-triage/',wait_until='networkidle')
  assert 'Tether Triage' in page.locator('h1').inner_text()
  tabs.nth(0).click()
  page.wait_for_url(base)
  assert tabs.nth(0).get_attribute('aria-current')=='page'
  assert page.locator('html').get_attribute('data-theme')=='light'
  assert not errors,errors
  print('PASS',width,'two independent collections, theme & categories')
  page.close()
 b.close()
