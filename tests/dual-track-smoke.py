"""Actual React / HTML interactions and two datasets, theme overrides and real host widths."""
import os,sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1].rstrip('/')+'/'
shot=Path('/tmp/new-dual-review');shot.mkdir(exist_ok=True)
def touchdrag(page,loc,dx,touch):
 loc.scroll_into_view_if_needed();r=loc.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
 if touch:
  c=page.context.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  for j in range(1,8):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*j/7,'y':y}]})
  c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
 else:page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y,steps=7);page.mouse.up()
def click(loc,touch):loc.tap() if touch else loc.click()
def values(w):return list(map(int,w.get_attribute('data-values').split(',')))
def fits(page,w,width):
 assert page.evaluate('document.documentElement.scrollWidth')<=width+1
 assert w.bounding_box()['width']<=width
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for width,touch in [(1440,False),(390,True),(320,True)]:
  page=b.new_page(viewport={'width':width,'height':860},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for suffix in ('','demo.html'):
   for slug in ('notice-ledger','balance-rail'):
    assert page.goto(base+'trials/'+slug+'/'+suffix,wait_until='networkidle').status==200
    w=page.get_by_test_id(slug);w.wait_for();fits(page,w,width)
    w.screenshot(path=str(shot/f'{slug}-{width}-{suffix or "react"}-start.png'))
    if slug=='notice-ledger':
     assert w.get_attribute('data-count')=='3'
     assert w.locator('.nl-slot[data-visible=true] .nl-row').count()==1
     click(w.locator('.nl-heading'),touch);assert w.locator('.nl-slot[data-visible=true] .nl-row').count()==3
     page.wait_for_timeout(220);w.screenshot(path=str(shot/f'notice-ledger-{width}-{suffix or "react"}-open.png'))
     button=w.get_by_role('button',name='Dismiss Design review requested')
     button.focus();button.press('Enter');expect(w).to_have_attribute('data-count','2')
     assert w.get_by_role('button',name='Dismiss Version 2.8 deployed').evaluate('e=>document.activeElement===e')
     click(w.get_by_role('button',name='Dismiss Storage nearly full'),touch);assert w.get_attribute('data-count')=='1'
     click(w.get_by_role('button',name='Dismiss Version 2.8 deployed'),touch);assert w.get_attribute('data-count')=='0'
     assert w.locator('.nl-empty').is_visible()
     if not suffix:
      click(page.get_by_role('button',name='Shop example'),touch)
      assert w.get_attribute('data-count')=='3'
      click(w.locator('.nl-heading'),touch);assert w.get_by_text('配送地址待确认').is_visible()
     else:
      page.evaluate("""()=>{const el=document.querySelector('md-notice-ledger');el.items=[{id:'s',title:'订单 #1024 已付款',description:'新订单 · ¥399.00',tone:'success'},{id:'w',title:'配送地址待确认',tone:'warning'}];el.setAttribute('label','消息中心');el.setAttribute('expanded','');window.received=[];el.addEventListener('notice-dismiss',e=>window.received.push(e.detail.id))}""")
      expect(w).to_have_attribute('data-count','2')
      click(w.get_by_role('button',name='Dismiss 订单 #1024 已付款'),touch)
      assert page.evaluate('window.received')==['s']
    else:
     start=values(w);assert start==[42,34,24]
     seam=w.get_by_role('slider').first
     touchdrag(page,seam,30,touch);end=values(w);assert end[0]>42 and end[1]<34 and end[2]==24 and sum(end)==100,end
     seam.focus();seam.press('End');assert values(w)==[68,8,24]
     seam.press('Home');assert values(w)==[10,66,24]
     seam.press('ArrowRight');assert values(w)==[11,65,24]
     if not touch:
      seam.scroll_into_view_if_needed();r=seam.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
      page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+50,y,steps=5)
      assert values(w)!=[11,65,24]
      seam.dispatch_event('pointercancel',{'pointerId':1,'pointerType':'mouse'})
      page.mouse.up();assert values(w)==[11,65,24]
     if not suffix:
      click(page.get_by_role('button',name='Infrastructure example'),touch)
      expect(w).to_have_attribute('data-values','32,20,12')
      w.get_by_role('slider').nth(1).press('ArrowLeft');assert values(w)==[32,19,13]
     else:
      page.evaluate("""()=>{const el=document.querySelector('md-balance-rail');el.items=[{id:'cpu',label:'Compute',minimum:8},{id:'store',label:'Storage',minimum:8},{id:'net',label:'Network',minimum:4}];el.value=[32,20,12];el.setAttribute('label','Resource allocation');el.setAttribute('unit','GB');window.ch=[];window.co=[];el.addEventListener('balance-change',e=>window.ch.push(e.detail.value));el.addEventListener('balance-commit',e=>window.co.push(e.detail.value))}""")
      expect(w).to_have_attribute('data-values','32,20,12')
      w.get_by_role('slider').nth(1).press('ArrowLeft');assert values(w)==[32,19,13]
      assert page.evaluate('window.ch.at(-1)')==[32,19,13] and page.evaluate('window.co.at(-1)')==[32,19,13]
    fits(page,w,width);w.screenshot(path=str(shot/f'{slug}-{width}-{suffix or "react"}-second.png'))
    assert not errors,errors
    print('PASS',width,slug,suffix or 'React',flush=True)
  page.close()
 # Real external host with no shared shell, both components in one page.
 dest=Path('dist/dual-track-host.html')
 dest.write_text('''<!doctype html><meta charset=utf-8><style>body{font:16px Arial;margin:10px;background:#f3f3f2}main{width:540px;margin:auto}h1{color:purple}.host{margin:20px auto}.theme{--md-surface:#242831;--md-fg:#fff;--md-muted:#c7c9d2;--md-border:#66707c;--md-accent:#9aabff;--md-radius:4px}</style><h1>Host</h1><main><link rel=stylesheet href="trials/notice-ledger/embed.css"><script defer src="trials/notice-ledger/embed.js"></script><link rel=stylesheet href="trials/balance-rail/embed.css"><script defer src="trials/balance-rail/embed.js"></script><div class=host><md-notice-ledger label="Updates" expanded items='[{"id":"1","title":"一段特别长的中文通知标题用于检查自动换行","description":"LongNoSpaceTextLongNoSpaceTextLongNoSpaceText","tone":"error"},{"id":"2","title":"Saved"}]'></md-notice-ledger></div><div class=host><md-balance-rail items='[{"id":"a","label":"Compute with a long label","minimum":5},{"id":"b","label":"Storage","minimum":10},{"id":"c","label":"Network","minimum":10}]' value='[35,35,30]' label="Resource allocation" unit="GB"></md-balance-rail></div></main>''')
 try:
  page=b.new_page(viewport={'width':1200,'height':900},reduced_motion='reduce')
  page.goto(base+'dual-track-host.html',wait_until='networkidle')
  assert page.locator('h1').evaluate('e=>getComputedStyle(e).color')=='rgb(128, 0, 128)'
  for width in (540,390,320,260):
   page.locator('main').evaluate('(e,n)=>e.style.width=n+"px"',width)
   for name in ('notice-ledger','balance-rail'):
    w=page.get_by_test_id(name)
    host=w.locator('xpath=ancestor::div[contains(@class,"host")]')
    assert host.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(name,width,host.evaluate('e=>[e.scrollWidth,e.clientWidth]'))
    assert w.bounding_box()['width']<=width
    if width in (540,260):w.screenshot(path=str(shot/f'{name}-{width}-host.png'))
   print('PASS independent host',width,flush=True)
  page.locator('main').evaluate("e=>e.classList.add('theme')")
  assert page.locator('.nl-heading').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(36, 40, 49)'
  assert page.locator('.md-balance-rail').evaluate('e=>getComputedStyle(e).backgroundColor')=='rgb(36, 40, 49)'
  for name in ('notice-ledger','balance-rail'):page.get_by_test_id(name).screenshot(path=str(shot/f'{name}-theme.png'))
  page.locator('md-notice-ledger').evaluate("e=>e.setAttribute('disabled','')")
  assert page.get_by_role('button',name='Dismiss Saved').is_disabled()
  page.locator('md-balance-rail').evaluate("e=>e.setAttribute('disabled','')")
  w=page.get_by_test_id('balance-rail');before=values(w)
  w.get_by_role('slider').first.dispatch_event('keydown',{'key':'ArrowRight'});assert values(w)==before
  page.locator('md-balance-rail').evaluate('e=>e.value=[0]')
  expect(w).to_have_attribute('data-invalid','true')
  print('PASS scoped dark overrides, host isolation, disabled, invalid',flush=True)
 finally:dest.unlink(missing_ok=True)
 b.close()
