"""Spine Index visual identity and interaction regression."""
import os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1].rstrip("/")+"/"
out=Path('/tmp/spine-v3');out.mkdir(exist_ok=True)
def selected(w):return w.get_by_role('option',selected=True).inner_text()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for width in (1440,390,320):
  touch=width<400
  page=b.new_page(viewport={'width':width,'height':900},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if width==320 else 'no-preference')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_default_timeout(4000)
  for suffix in ('','demo.html'):
   assert page.goto(base+'trials/spine-index/'+suffix,wait_until='domcontentloaded').status==200
   w=page.locator('.md-si');rail=w.get_by_role('listbox');rail.wait_for()
   w.screenshot(path=str(out/f'{width}-{suffix or "react"}-default.png'))
   opts=w.get_by_role('option');rail.press('End');last=selected(w);rail.press('Home');first=selected(w);assert first!=last
   if not touch:
    option=opts.nth(2);rib=option.locator('.md-si__rib');r=rib.bounding_box();option.hover();page.wait_for_timeout(220);z=rib.bounding_box()
    assert z['width']>r['width']+10,(r,z)
    w.screenshot(path=str(out/f'{width}-{suffix or "react"}-hover.png'))
   (opts.last.tap() if touch else opts.last.click());assert selected(w)==last
   # Pointer scrubbing over the full rail and back. Each option is stable while visual rows expand.
   rail.scroll_into_view_if_needed();rect=rail.bounding_box();x=rect['x']+rect['width']*.55;y=rect['y']+8;far=rect['y']+rect['height']-8
   if touch:
    c=page.context.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
    for i in range(1,10):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y+(far-y)*i/9}]})
    assert selected(w)==last
    for i in range(1,10):c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':far-(far-y)*i/9}]})
    c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});c.detach()
   else:
    page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,far,steps=10);assert selected(w)==last;page.mouse.move(x,y,steps=10);page.mouse.up()
   assert selected(w)==first
   assert w.get_attribute('data-scrubbing') is None
   if suffix:
    el=page.locator('md-spine-index');el.evaluate("""e=>{e.items=[{id:'a',label:'特别长的国际设计系统生产组件规范说明和发布验收流程',weight:1,content:'详细文案'.repeat(40)},{id:'b',label:'Extremely long section heading for a design system technical reference',weight:10000,content:'Details'},{id:'c',label:'Third',weight:5}];e.setAttribute('value','b');e.style.display='block';e.style.width='260px';e.style.setProperty('--md-surface','#252933');e.style.setProperty('--md-fg','#f8f8ff');e.style.setProperty('--md-muted','#d3d7dd');e.style.setProperty('--md-accent','#a9b8ff');e.style.setProperty('--md-radius','6px')}""")
    expect(w.get_by_role('option',selected=True)).to_contain_text('Extremely')
    el.evaluate("e=>e.setAttribute('disabled','')");expect(rail).to_have_attribute('aria-disabled','true');rail.press('Home');assert 'Extremely' in selected(w)
    el.evaluate("e=>{e.removeAttribute('disabled');e.setAttribute('value','a')}");expect(w.get_by_role('option',selected=True)).to_contain_text('特别长')
    assert w.locator('.md-si__preview').bounding_box()['width']>200
    assert w.locator('.md-si__preview').evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(37, 41, 51)'
    assert rail.evaluate("e=>getComputedStyle(e).backgroundColor")=='rgb(37, 41, 51)'
    w.screenshot(path=str(out/f'{width}-long.png'))
    el.evaluate("e=>e.items=[]");expect(w.get_by_role('status')).to_have_text('No sections')
   else:
    page.get_by_role('button',name='课程章节（按时长）').click();rail.press('End');assert '发布前' in selected(w)
   assert not errors,errors
   print('PASS',width,suffix or 'React',flush=True)
  page.close()
 b.close()
