"""Test the continuous gallery and detail navigation, using actual interactions."""
from playwright.sync_api import sync_playwright
from os import environ
from sys import argv
base=argv[1].rstrip('/')+'/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=environ.get('CHROMIUM_BIN'),args=['--no-sandbox'])
 for width,height in [(1440,900),(1024,768),(390,844),(320,820)]:
  page=b.new_page(viewport={'width':width,'height':height})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+'docs/',wait_until='networkidle')
  tabs=page.locator('.collection-tab')
  assert tabs.count()==2 and tabs.nth(0).get_attribute('aria-current')=='page'
  assert page.locator('.gallery-item').count()==13
  assert page.locator('.gallery-item:visible').count()==13
  assert page.locator('.archive-item,#usage').count()==0
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  assert page.locator('.gallery-item').evaluate_all('els=>els.every((e,i)=>!i||e.getBoundingClientRect().top>=els[i-1].getBoundingClientRect().bottom-1)')
  frame=page.locator('#work-frame-shift')
  frame.scroll_into_view_if_needed()
  frame.locator('.md-frame').wait_for()
  frame.locator('.md-frame-opt').nth(2).click()
  assert frame.locator('.md-frame').get_attribute('data-ratio')=='4:5'
  frame.locator('.md-frame-opt').first.click()
  page.locator('#theme-toggle').click()
  assert page.locator('html').get_attribute('data-theme')=='dark'
  if width==1440 and '--screenshots' in argv:page.screenshot(path='/tmp/gallery-dark.png')
  page.locator('#theme-toggle').click()
  if width==1440 and '--screenshots' in argv:page.screenshot(path='/tmp/gallery-light.png')
  tuck=page.locator('#work-tuck-card')
  tuck.scroll_into_view_if_needed()
  tuck.get_by_role('button',name='Archive').click()
  assert tuck.locator('.md-tuck').get_attribute('data-archived')=='true'
  tuck.get_by_role('button',name='Restore').click()
  crest=page.locator('#work-crest')
  crest.scroll_into_view_if_needed()
  slider=crest.get_by_role('slider')
  slider.focus();page.keyboard.press('ArrowRight')
  assert slider.input_value()=='65'
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  if width==1440 and '--screenshots' in argv:page.screenshot(path='/tmp/gallery-scrolled.png')
  if width==390 and '--screenshots' in argv:page.screenshot(path='/tmp/gallery-phone.png',full_page=True)
  page.locator('[data-category=cards]').click()
  assert page.locator('.gallery-item:visible').count()==2 and tuck.is_visible()
  page.locator('[data-category=type]').click()
  assert page.locator('.gallery-item:visible').count()==1 and not page.locator('#archive-empty').is_visible()
  page.locator('[data-category=""]').click()
  assert page.locator('.gallery-item:visible').count()==13
  tuck.get_by_role('link',name='查看组件 ↗').click()
  page.wait_for_url('**/tuck-card/')
  assert page.locator('#usage').count()==1
  assert page.locator('.gallery-item,.archive-item').count()==0
  page.locator('.category-tab[href*="category=media"]').click()
  page.wait_for_url('**/docs/?category=media#archive')
  assert page.locator('.gallery-item:visible').count()==2 and frame.is_visible()
  tabs.nth(1).click()
  page.wait_for_url('**/muse/')
  assert tabs.nth(1).get_attribute('aria-current')=='page'
  assert page.locator('.gallery-item').count()==2
  assert page.locator('.gallery-item:visible').count()==2
  assert page.locator('.archive-item,#usage').count()==0
  dial=page.locator('#work-muse-gear-dial').get_by_role('slider')
  dial.focus();page.keyboard.press('End')
  assert dial.get_attribute('aria-valuenow')=='100'
  triage=page.locator('#work-muse-tether-triage')
  triage.scroll_into_view_if_needed()
  triage.locator('md-muse-tether-triage > *').first.wait_for()
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
  page.locator('[data-category=physics]').click()
  assert page.locator('.gallery-item:visible').count()==1 and triage.is_visible()
  page.locator('[data-category=""]').click()
  tabs.nth(0).click()
  page.wait_for_url(base+'docs/')
  assert not errors,errors
  print('PASS',width,'both galleries, scrolling, interactive examples, filters, theme, detail and return')
  page.close()
 b.close()
