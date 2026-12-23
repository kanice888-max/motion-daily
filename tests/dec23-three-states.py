"""Focused state and multi-instance regression for the three redesign candidates."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, time, os, json, html
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist';PORT=8796
S='http://127.0.0.1:'+str(PORT)
server=subprocess.Popen(['python','-m','http.server',str(PORT),'--directory',str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.7)
cases=[]
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
  for slug,tag in [('ink-register','md-ink-register'),('latch-switch','md-latch-switch'),('vector-pad','md-pleat-split')]:
   page=b.new_page(viewport={'width':1100,'height':850});errors=[]
   page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(S+'/trials/'+slug+'/demo.html');page.locator(tag).wait_for()
   page.evaluate("""tag=>{const a=document.querySelector(tag),b=document.createElement(tag);b.id='second';b.setAttribute('data-props',a.getAttribute('data-props')||'{}');a.after(b);window.events=[];for(const name of ['latch-change','pleat-change'])document.addEventListener(name,e=>events.push(e.detail.value))}""",tag)
   a=page.locator(tag).first;second=page.locator('#second')
   if slug=='ink-register':
    assert a.locator('.ir-under').get_attribute('aria-hidden')=='true'
    second.evaluate("""e=>e.setProps({text:'中文排版测试 / Long test',offset:0,align:'center'})""")
    second.locator('.ir-top').wait_for()
    assert second.locator('.ir-top').inner_text()=='中文排版测试 / Long test'
    for v in [24,2,20,0]:
     second.evaluate('(e,v)=>e.setProps({...e.props,offset:v})',v)
    page.wait_for_timeout(450)
    assert second.locator('.md-ink-register').evaluate("e=>e.style.getPropertyValue('--register-offset')")=='0px'
    assert second.locator('.ir-top').evaluate('e=>new DOMMatrix(getComputedStyle(e).transform).m41')==0
    assert a.locator('.ir-top').inner_text()!='中文排版测试 / Long test'
    second.evaluate("e=>e.setProps({text:'',offset:99,enabled:false})")
    assert second.locator('.ir-top').inner_text()==''
    assert second.locator('.md-ink-register').evaluate("e=>e.style.getPropertyValue('--register-offset')")=='0px'
   elif slug=='latch-switch':
    sw=a.get_by_role('switch');sw2=second.get_by_role('switch');sw2.wait_for()
    old=sw2.get_attribute('aria-checked');sw.click();assert sw.get_attribute('aria-checked')!=old and sw2.get_attribute('aria-checked')==old
    page.wait_for_timeout(400)
    matrix=sw.locator('.ls-arm').evaluate('e=>getComputedStyle(e).transform')
    sw.click();page.wait_for_timeout(60);sw.click();page.wait_for_timeout(400)
    assert sw.locator('.ls-arm').evaluate('e=>getComputedStyle(e).transform')==matrix
    second.evaluate("e=>e.setProps({label:'Controlled',value:false,disabled:false})")
    sw2.click();assert sw2.get_attribute('aria-checked')=='false' and page.evaluate('events.at(-1)') is True
    second.evaluate("e=>e.setProps({label:'Controlled',value:true,disabled:true})")
    page.wait_for_timeout(180)
    assert sw2.get_attribute('aria-checked')=='true' and sw2.is_disabled()
   else:
    g=a.get_by_role('separator');g2=second.get_by_role('separator');g2.wait_for()
    old=g2.get_attribute('aria-valuenow');g.focus();page.keyboard.press('End');maxval=int(g.get_attribute('aria-valuemax'));assert int(g.get_attribute('aria-valuenow'))==maxval and g2.get_attribute('aria-valuenow')==old
    # Actual resizing, not merely overlay movement.
    f=a.locator('.ps-frame').bounding_box();l=a.locator('.ps-left').bounding_box();r=a.locator('.ps-right').bounding_box()
    assert abs(l['width']/(f['width']-44)-maxval/100)<.01 and abs(r['width']/(f['width']-44)-(100-maxval)/100)<.01
    x,y=g.bounding_box()['x']+22,g.bounding_box()['y']+40
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(f['x']+f['width']*.52,y,steps=4)
    page.mouse.move(f['x']+f['width']*.62,y,steps=3)
    assert 60<=int(g.get_attribute('aria-valuenow'))<=66
    g.dispatch_event('pointercancel');page.mouse.up()
    assert a.locator('.md-pleat-split').get_attribute('data-active')=='false'
    second.evaluate("e=>e.setProps({value:28})")
    g2.focus();page.keyboard.press('End');assert int(g2.get_attribute('aria-valuenow'))==max(28,int(g2.get_attribute('aria-valuemin'))) and page.evaluate('events.at(-1)')==int(g2.get_attribute('aria-valuemax'))
    second.evaluate("e=>e.setProps({...e.props,value:120,disabled:true})")
    page.wait_for_timeout(180)
    assert g2.get_attribute('aria-valuenow')==g2.get_attribute('aria-valuemax') and g2.get_attribute('aria-disabled')=='true'
    second.evaluate("e=>e.setProps({defaultValue:48},true)")
    page.wait_for_timeout(180)
    assert g2.get_attribute('aria-valuenow')=='48'
   second.evaluate('e=>e.remove()');assert page.locator('#second').count()==0
   assert not errors,errors
   cases.append(slug);page.close()
  # Touch drag through Chrome devtools protocol (rather than a fake mouse test).
  ctx=b.new_context(viewport={'width':390,'height':900},is_mobile=True,has_touch=True,reduced_motion='reduce')
  page=ctx.new_page();page.goto(S+'/trials/vector-pad/demo.html');g=page.get_by_role('separator');g.scroll_into_view_if_needed();r=page.locator('.ps-frame').bounding_box();box=g.bounding_box()
  cdp=ctx.new_cdp_session(page)
  def touch(t,x,y): cdp.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':[] if t=='touchEnd' else [{'x':x,'y':y,'id':1}]})
  x=box['x']+box['width']/2;y=box['y']+box['height']/2
  touch('touchStart',x,y)
  for fraction in [.48,.55,.63,.7]:touch('touchMove',r['x']+r['width']*fraction,y)
  touch('touchEnd',0,0);assert min(67,int(g.get_attribute('aria-valuemax')))<=int(g.get_attribute('aria-valuenow'))<=int(g.get_attribute('aria-valuemax'))
  assert page.locator('.md-pleat-split').get_attribute('data-active')=='false'
  cases.append('pleat true touch drag');ctx.close()
  for suffix in ['index.html','demo.html']:
   page=b.new_page(viewport={'width':390,'height':900},has_touch=True,reduced_motion='reduce')
   page.goto(S+'/trials/vector-pad/'+suffix);root=page.locator('.md-pleat-split');root.wait_for()
   page.locator('#demo').evaluate("e=>e.style.width='240px'");page.wait_for_timeout(250)
   grip=root.get_by_role('separator')
   for key in ['Home','End']:
    grip.focus();page.keyboard.press(key);page.wait_for_timeout(100)
    l=root.locator('.ps-left').bounding_box();g=grip.bounding_box();r=root.locator('.ps-right').bounding_box()
    assert l['x']+l['width']<=g['x']+.5 and g['x']+g['width']<=r['x']+.5
    assert root.evaluate('e=>e.scrollWidth<=e.clientWidth+1')
   page.close()
  cases.append('240px both formats and boundaries');b.close()
 print('PASS:', ', '.join(cases))
finally:server.terminate()
