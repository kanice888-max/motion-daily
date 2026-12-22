"""Actual Dot trial review: host state, overlapping boundaries, narrow containers, rapid reversal."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1].rstrip('/')+'/'
shots=Path('/tmp/dot-trials-review');shots.mkdir(exist_ok=True)
def press(page,q,ms,touch=False):
 q.scroll_into_view_if_needed();r=q.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
 if touch:
  c=page.context.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]});page.wait_for_timeout(ms);c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
 else:page.mouse.move(x,y);page.mouse.down();page.wait_for_timeout(ms);page.mouse.up()
def drag(page,q,dx,dy,touch=False,cancel=False):
 q.scroll_into_view_if_needed();r=q.bounding_box();x=r['x']+r['width']/2;y=r['y']+r['height']/2
 if touch:
  c=page.context.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
  for i in range(1,7):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x+dx*i/6,'y':y+dy*i/6}]})
  c.send('Input.dispatchTouchEvent',{'type':'touchCancel' if cancel else 'touchEnd','touchPoints':[]});c.detach()
 else:page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+dx,y+dy,steps=8);page.mouse.up()
def nav(page,path):
 assert page.goto(base+path,wait_until='domcontentloaded').status==200
def selected(w):return w.get_by_role('option',selected=True).inner_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for width in [1440,390,320]:
  touch=width<400
  page=b.new_page(viewport={'width':width,'height':900},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  page.set_default_timeout(4000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  for suffix in ('','demo.html'):
   # confirm never claims success before host accepts. Test cancel, failure, retry, success, undo.
   nav(page,'trials/clasp-confirm/'+suffix);w=page.locator('.md-cc');q=w.locator('.md-cc__btn');w.wait_for()
   if suffix:page.evaluate("()=>{window.confirmCount=0;document.addEventListener('clasp-confirm',()=>window.confirmCount++)}")
   press(page,q,160,touch);expect(w).to_have_attribute('data-phase','idle')
   press(page,q,620,touch);press(page,q,620,touch);expect(w).to_have_attribute('data-phase','idle')
   press(page,q,1400,touch);expect(w).to_have_attribute('data-phase','pending')
   press(page,q,1400,touch);expect(w).to_have_attribute('data-phase','pending')
   if suffix:assert page.evaluate('window.confirmCount')==1
   page.get_by_role('button',name='宿主返回失败').click();expect(w).to_have_attribute('data-phase','error')
   q.focus();page.keyboard.down('Space');page.wait_for_timeout(1400);page.keyboard.up('Space');expect(w).to_have_attribute('data-phase','pending')
   page.get_by_role('button',name='宿主返回成功').click();expect(w).to_have_attribute('data-phase','done')
   w.locator('.md-cc__undo').click();expect(w).to_have_attribute('data-phase','idle')
   if suffix:
    el=page.locator('md-clasp-confirm');el.evaluate("""e=>{e.setAttribute('label','确认提交所有国际设计系统生产数据及相关文档给全部外部订阅者');e.setAttribute('threshold-label','本次操作会影响所有生产账户，请充分确认后再申请执行');e.setAttribute('hold-duration','500');e.setAttribute('tone','neutral');e.setAttribute('disabled','');e.style.display='block';e.style.width='260px';e.style.setProperty('--md-surface','#222633');e.style.setProperty('--md-fg','#f7f8ff');e.style.setProperty('--md-accent','#a9b8ff');e.style.setProperty('--md-border','#8a94a4');e.style.setProperty('--md-radius','6px')}""")
    expect(q).to_be_disabled();page.wait_for_timeout(260);lab=q.locator('.md-cc__label');assert lab.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
    assert q.evaluate("e=>getComputedStyle(e).getPropertyValue('--cc-bg').trim()")=='#222633'
    w.screenshot(path=str(shots/f'clasp-{width}-long.png'))
    el.evaluate("e=>e.removeAttribute('disabled')");expect(q).to_be_enabled();press(page,q,1100,touch);expect(w).to_have_attribute('data-phase','pending')
   else:
    page.get_by_role('button',name='场景 B：群发通知').click();press(page,q,1500,touch);expect(w).to_have_attribute('data-phase','pending')
   print('PASS clasp',width,suffix or 'React',flush=True)
   # spine real host controlled state and narrow content. 
   nav(page,'trials/spine-index/'+suffix);w=page.locator('.md-si');rail=w.get_by_role('listbox');rail.wait_for()
   rail.press('End');last=selected(w);rail.press('Home');first=selected(w);assert first!=last
   option=w.get_by_role('option').last
   r=option.bounding_box()
   (option.tap() if touch else option.click());assert selected(w)==last
   if suffix:
    el=page.locator('md-spine-index');el.evaluate("""e=>{e.items=[{id:'a',label:'特别长的国际设计系统生产组件规范说明和发布验收流程',weight:1,content:'详细文案'.repeat(40)},{id:'b',label:'Extremely long section heading for a design system technical reference',weight:10000,content:'Details'},{id:'c',label:'Third',weight:5}];e.setAttribute('value','b');e.style.display='block';e.style.width='260px';e.style.setProperty('--md-surface','#252933');e.style.setProperty('--md-fg','#f8f8ff');e.style.setProperty('--md-muted','#d3d7dd');e.style.setProperty('--md-accent','#a9b8ff');e.style.setProperty('--md-radius','6px')}""")
    page.wait_for_timeout(100);assert 'Extremely' in selected(w)
    el.evaluate("e=>e.setAttribute('disabled','')");rail.press('Home');page.wait_for_timeout(100);assert 'Extremely' in selected(w)
    el.evaluate("e=>{e.removeAttribute('disabled');e.setAttribute('value','a')}");page.wait_for_timeout(100);assert '特别长' in selected(w)
    assert w.locator('.md-si__preview').bounding_box()['width']>200
    assert w.locator('.md-si__preview').evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(37, 41, 51)'
    assert rail.evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(37, 41, 51)'
    w.screenshot(path=str(shots/f'spine-{width}-long.png'))
    el.evaluate("e=>e.items=[]");expect(w.get_by_role('status')).to_have_text('No sections')
   else:
    page.get_by_role('button',name='课程章节（按时长）').click();rail.press('End');assert '发布前' in selected(w)
   print('PASS spine',width,suffix or 'React',flush=True)
   # compare normal vs collided allocation; both separate hit-test targets respond.
   nav(page,'trials/balance-rail/'+suffix);w=page.get_by_test_id('balance-rail');w.wait_for()
   seam=w.get_by_role('slider').first;drag(page,seam,30,0,touch);assert sum(map(int,w.get_attribute('data-values').split(',')))==100
   if suffix:
    el=page.locator('md-balance-rail');el.evaluate("""e=>{e.items=[{id:'a',label:'A'},{id:'b',label:'B'},{id:'c',label:'C'}];e.value=[50,0,50]}""")
    expect(w).to_have_attribute('data-lanes','2');seams=w.get_by_role('slider');seams.first.scroll_into_view_if_needed()
    assert seams.evaluate_all("""a=>a.every(e=>{let r=e.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('[role=slider]')===e})""")
    w.screenshot(path=str(shots/f'balance-{width}-coincident.png'))
    drag(page,seams.first,-25,0,touch);assert int(w.get_attribute('data-values').split(',')[1])>0
    el.evaluate('e=>e.value=[50,0,50]');expect(w).to_have_attribute('data-lanes','2')
    drag(page,seams.nth(1),25,0,touch);assert int(w.get_attribute('data-values').split(',')[1])>0
    el.evaluate("e=>e.setAttribute('disabled','')");expect(w).to_have_attribute('data-disabled','true');before=w.get_attribute('data-values');seams.first.press('ArrowRight');assert before==w.get_attribute('data-values')
   else:
    page.get_by_role('button',name='Infrastructure example').click();expect(w).to_have_attribute('data-values','32,20,12')
   print('PASS balance',width,suffix or 'React',flush=True)
   # retained rows during immediate reverse; no second mount; focus/empty tested by dual-track smoke.
   nav(page,'trials/notice-ledger/'+suffix);w=page.get_by_test_id('notice-ledger');q=w.locator('.nl-heading');q.wait_for()
   page.evaluate("()=>window.rowBefore=document.querySelector('.nl-row[data-id=b]')")
   q.click()
   if not touch:
    page.wait_for_timeout(45);intermediate=w.locator('.nl-slot').nth(1).bounding_box()['height']
    assert 0<intermediate<82,intermediate
   q.click();q.click();page.wait_for_timeout(250);expect(w).to_have_attribute('data-expanded','true')
   assert page.evaluate("window.rowBefore===document.querySelector('.nl-row[data-id=b]')")
   assert w.locator('.nl-slot[data-visible=true]').count()==3
   w.screenshot(path=str(shots/f'notice-{width}-{suffix or "react"}.png'))
   assert not errors,errors
   print('PASS notice',width,suffix or 'React',flush=True)
  page.close()
 # Host with no shared shell; data assigned before defer scripts upgrade custom elements.
 host=Path('dist/trial-host-test.html')
 host.write_text("""<!doctype html><meta charset=utf-8><style>body{margin:10px;font:16px Arial;color:#333}main{width:260px;--md-surface:#252933;--md-fg:#f8f8ff;--md-accent:#a9b8ff;--md-border:#8993a5;--md-radius:6px}h1{color:purple}</style><h1>Host</h1><main><link rel=stylesheet href=trials/spine-index/embed.css><script defer src=trials/spine-index/embed.js></script><md-spine-index></md-spine-index><md-spine-index></md-spine-index><link rel=stylesheet href=trials/clasp-confirm/embed.css><script defer src=trials/clasp-confirm/embed.js></script><md-clasp-confirm label="Confirm document archive"></md-clasp-confirm><script>const es=document.querySelectorAll('md-spine-index');es.forEach(e=>{e.items=[{id:'a',label:'Long documentation chapter',weight:1,content:'First'},{id:'b',label:'Long course chapter',weight:2,content:'Second'}];e.value='b'})</script></main>""")
 try:
  page=b.new_page(viewport={'width':1200,'height':900});nav(page,'trial-host-test.html')
  sp=page.locator('.md-si');expect(sp).to_have_count(2)
  assert all('Long course' in selected(w) for w in sp.all())
  ids=page.get_by_role('listbox').evaluate_all("els=>els.map(e=>e.getAttribute('aria-activedescendant'))")
  assert len(set(ids))==2,ids
  assert page.locator('h1').evaluate("e=>getComputedStyle(e).color")=='rgb(128, 0, 128)'
  assert sp.first.locator('.md-si__preview').evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(37, 41, 51)'
  page.wait_for_timeout(260);assert page.locator('.md-cc__btn').evaluate("e=>getComputedStyle(e).getPropertyValue('--cc-bg').trim()")=='#252933'
  print('PASS independent host, unique IDs, pre-upgrade props, scoped CSS',flush=True)
 finally:host.unlink(missing_ok=True)
 b.close()
