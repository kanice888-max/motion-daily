from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
pdir=Path(sys.argv[1] if len(sys.argv)>1 else os.getenv('REVIEW_DIR','node_modules/.review/promotion-gallery'));pdir.mkdir(parents=True,exist_ok=True)
import http.server,functools,threading
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=sys.argv[2] if len(sys.argv)>2 else str(Path(__file__).resolve().parents[1]/"dist")))
threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}' 
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for w in [1440,390]:
  for theme in ['light','dark']:
   page=b.new_page(viewport={'width':w,'height':1000},has_touch=w==390,is_mobile=w==390)
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'/docs/',wait_until='domcontentloaded')
   if theme=='dark':page.locator('#theme-toggle').click()
   for s in ['ink-register','line-reveal','pulse-stamp','scroll-shutter']:
    row=page.locator('#work-'+s);row.scroll_into_view_if_needed();stage=row.locator('.gallery-demo');stage.locator('.md-'+s).wait_for();page.wait_for_timeout(1200)
    row.screenshot(path=str(pdir/f'{s}-{w}-{theme}-gallery.png'))
    d=stage.locator('.md-'+s)
    print(s,w,theme,d.bounding_box(),d.evaluate('e=>getComputedStyle(e).fontSize'),flush=True)
    assert stage.get_attribute('data-loaded')=='true'
    if s=='line-reveal':assert float(d.evaluate('e=>getComputedStyle(e).fontSize')[:-2])>=32
    if s=='ink-register':assert d.locator('.ir-mark').count()==2 and d.locator('.ir-top').inner_text()=='OFF\nREGISTER'
    if s=='pulse-stamp':assert d.bounding_box()['width']>=140 and stage.locator('.ps-showcase > strong').inner_text()=='Publishing'
    if s=='scroll-shutter':
     sc=stage.locator('.ss-scroll');sc.evaluate('e=>e.scrollTop=e.scrollHeight');page.wait_for_timeout(220);assert d.get_attribute('aria-valuenow')=='100';stage.screenshot(path=str(pdir/f'{s}-{w}-{theme}-end.png'));sc.evaluate('e=>e.scrollTop=0')
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errors,errors
   page.close()
 b.close()
