"""Extra full-score state, interruption and scoped multi-instance tests after six candidate changes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,threading,http.server,functools,json
d=Path(__file__).resolve().parents[1]/'dist'
class Q(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=str(d)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox'])
 results=[]
 for slug in ['ink-register','scroll-shutter','pulse-stamp','line-reveal','spine-index','notice-ledger']:
  for width in [1440,390]:
   mobile=width==390;ctx=b.new_context(viewport={'width':width,'height':900},has_touch=mobile,is_mobile=mobile)
   page=ctx.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
   page.goto(base+'six-review/'+slug+'-'+('1' if mobile else '0')+'.html')
   tag=page.locator('md-'+slug);tag.wait_for();page.wait_for_timeout(100)
   if slug=='ink-register':
    text='中文长标题 "abc" & <tag>\n</script> 😀'
    tag.evaluate('(e,v)=>e.setProps({text:v,offset:24,align:"left"})',text)
    page.wait_for_timeout(400);assert tag.locator('.ir-top').text_content()==text;assert tag.locator('.ir-under').get_attribute('aria-hidden')=='true'
    for n in [0,24,1,20,8,0]:tag.evaluate('(e,n)=>e.setProps({...e.props,offset:n})',n);page.wait_for_timeout(45)
    page.wait_for_timeout(400);assert tag.locator('.ir-top').evaluate('(e)=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m41')==0
    tag.evaluate('(e)=>e.setProps({...e.props,enabled:false,offset:24})');page.wait_for_timeout(60);assert tag.locator('.md-ink-register').evaluate("e=>e.style.getPropertyValue('--register-offset')")=='0px'
    tag.evaluate('(e)=>e.setProps({text:"",offset:12})');assert tag.locator('.ir-top').text_content()==''
   elif slug=='scroll-shutter':
    for n in [0,55,12,100,0,100,55]:
     tag.evaluate('(e,n)=>e.setProps({progress:n,label:"Controlled"})',n)
     page.wait_for_function('n=>document.querySelector(".md-scroll-shutter")?.getAttribute("aria-valuenow")===String(n)',arg=n)
    page.wait_for_timeout(200);assert tag.locator('i').nth(6).evaluate("e=>parseFloat(e.style.getPropertyValue('--amount'))")>0
    tag.evaluate('(e)=>e.setProps({progress:999})');page.wait_for_timeout(100);assert tag.locator('[role=progressbar]').get_attribute('aria-valuenow')=='100'
    tag.evaluate('(e)=>e.setProps({progress:-99})');page.wait_for_timeout(100);assert tag.locator('[role=progressbar]').get_attribute('aria-valuenow')=='0'
    assert tag.locator('.ss-example').count()==0
   elif slug=='pulse-stamp':
    for status,progress in [('waiting',0),('working',-5),('working',55),('success',3),('error',20),('waiting',0),('working',150)]:
     tag.evaluate('(e,p)=>e.setProps(p)',{'status':status,'progress':progress,'label':'长状态名称'})
     page.wait_for_function('s=>document.querySelector(".md-pulse-stamp")?.dataset.status===s',arg=status)
     assert tag.locator('[role=status]').get_attribute('aria-label').startswith('长状态名称')
    assert tag.locator('.ps-center').inner_text()=='100%';assert tag.locator('.ps-notches i[data-lit=true]').count()==24
    tag.evaluate('(e)=>e.setProps({status:"wrong",progress:0})');page.wait_for_timeout(80);assert tag.locator('.md-pulse-stamp').get_attribute('data-status')=='waiting'
   elif slug=='line-reveal':
    text='中文与 English\n"<测试> & \' 😀 </script>"'
    tag.evaluate('(e,t)=>e.setAttribute("data-props",JSON.stringify({text:t,direction:"right",delay:100,duration:600}))',text)
    page.wait_for_timeout(100);assert tag.locator('.md-lr-content > span:first-child').text_content()==text
    # Change timing while in motion. Same text and one readable final source.
    tag.evaluate('(e)=>e.setAttribute("data-props",JSON.stringify({...JSON.parse(e.getAttribute("data-props")),duration:220,delay:10}))');page.wait_for_timeout(40);tag.evaluate('(e)=>e.replay()');tag.evaluate('(e)=>e.replay()')
    page.wait_for_function("()=>document.querySelector('.md-lr-layers').childElementCount===0",timeout=5000)
    assert tag.locator('.md-lr-content > span:first-child').text_content()==text
    tag.evaluate('(e)=>e.setAttribute("data-props",JSON.stringify({text:"",duration:600}))');page.wait_for_timeout(80);assert tag.locator('.md-lr-layers').evaluate('(e)=>e.childElementCount')==0
   elif slug=='spine-index':
    w=tag.locator('.md-si');rail=w.get_by_role('listbox');assert w.locator('.md-si__preview').count()==0
    tag.evaluate("""e=>{e.items=[{id:'a',label:'非常长的章节标题必须换行仍可读',weight:1},{id:'b',label:'Different long heading in English that should wrap visibly',weight:999},{id:'c',label:'Third',weight:2}];e.value='b';e.setAttribute('progress','1.5')}""")
    page.wait_for_timeout(150);assert 'Different' in w.get_by_role('option',selected=True).inner_text()
    tag.evaluate("(e)=>e.setAttribute('disabled','')");rail.press('Home');assert 'Different' in w.get_by_role('option',selected=True).inner_text()
    tag.evaluate("(e)=>e.removeAttribute('disabled')");page.wait_for_function("()=>document.querySelector('.md-si__rail')?.getAttribute('aria-disabled')==='false'");rail.press('Home');page.wait_for_timeout(80);assert '非常长' in w.get_by_role('option',selected=True).inner_text()
    # True drag reversed to first row; final active state stable.
    rail.scroll_into_view_if_needed();bb=rail.bounding_box();x=bb['x']+bb['width']*.55;y=bb['y']+8;z=bb['y']+bb['height']-8
    if mobile:
     c=ctx.new_cdp_session(page);c.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
     for yy in [z,y]:c.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':yy}]})
     c.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
    else:page.mouse.move(x,y);page.mouse.down();page.mouse.move(x,z,steps=5);page.mouse.move(x,y,steps=5);page.mouse.up()
    assert '非常长' in w.get_by_role('option',selected=True).inner_text()
    tag.evaluate('e=>e.items=[]');w.get_by_role('status').wait_for()
   elif slug=='notice-ledger':
    w=tag.locator('.md-notice-ledger');q=w.locator('.nl-heading')
    page.evaluate("()=>window.row=document.querySelector('.nl-row[data-id=b]')")
    q.click();page.wait_for_timeout(50);q.click();q.click();page.wait_for_timeout(250)
    assert w.locator('.nl-slot[data-visible=true]').count()==3;assert page.evaluate("window.row===document.querySelector('.nl-row[data-id=b]')")
    tag.evaluate("(e)=>e.setAttribute('disabled','')");page.wait_for_timeout(80);assert q.is_disabled();tag.evaluate("(e)=>e.removeAttribute('disabled')");page.wait_for_timeout(80)
    while w.locator('.nl-dismiss:not([disabled])').count():
     w.locator('.nl-dismiss:not([disabled])').first.click();page.wait_for_timeout(130)
    assert w.get_attribute('data-count')=='0' and w.locator('.nl-empty').is_visible();assert q.is_disabled()
   page.emulate_media(reduced_motion='reduce')
   # Mount a separate actual instance, observe its component, compare ID namespaces,
   # and remove it with the first user's widget staying untouched.
   page.evaluate("""slug=>{let original=document.querySelector('md-'+slug),other=document.createElement('md-'+slug);for(const a of original.attributes)if(a.name!=='id')other.setAttribute(a.name,a.value);other.id='second-instance';other.style.cssText='display:block;max-width:240px;--md-fg:#334488;--md-accent:#AA5533;';document.body.append(other)}""",slug)
   page.wait_for_timeout(100)
   second=page.locator('#second-instance');assert second.locator(':scope > *').count()>0
   ids=page.locator('[id]').evaluate_all("els=>els.map(e=>e.id)")
   assert len(ids)==len(set(ids))
   page.evaluate("()=>document.getElementById('second-instance').remove()");assert tag.count()==1 and tag.evaluate("(e)=>e.isConnected")
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errs,errs
   results.append((slug,width,'PASS'));ctx.close()
  print(slug,'extra states PASS',flush=True)
 b.close()
print(json.dumps(results));srv.shutdown()
