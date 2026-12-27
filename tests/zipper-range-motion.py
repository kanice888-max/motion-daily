from playwright.sync_api import sync_playwright
from pathlib import Path
import os,http.server,functools,threading
out=Path(os.getenv('REVIEW_DIR','node_modules/.review/zipper-motion'));out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(Path(__file__).resolve().parents[1]/'dist')));threading.Thread(target=s.serve_forever,daemon=True).start();base=f'http://127.0.0.1:{s.server_port}/zipper-range/demo.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN') or os.getenv('CHROMIUM'),args=['--no-sandbox'])
 for width in (1440,390):
  page=b.new_page(viewport={'width':width,'height':900},has_touch=width==390,is_mobile=width==390)
  page.goto(base);w=page.locator('.md-zipper-range');w.wait_for();page.wait_for_timeout(250)
  h=w.locator('.zr-start');h.scroll_into_view_if_needed();box=h.bounding_box();plot=w.locator('.zr-plot').bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/2
  page.evaluate("""()=>{window.frames=[];window.recording=true;const tooth=document.querySelectorAll('.zr-upper')[5];function tick(t){window.frames.push([t,new DOMMatrixReadOnly(getComputedStyle(tooth).transform).m42]);if(window.recording)requestAnimationFrame(tick)}requestAnimationFrame(tick)}""")
  page.mouse.move(x,y);page.mouse.down();page.mouse.move(x-plot['width']*.15,y,steps=3);page.wait_for_timeout(65);page.screenshot(path=str(out/f'{width}-mid.png'))
  frame_before=page.locator('.zr-upper').nth(5).evaluate("e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42")
  page.mouse.move(x,y,steps=1)
  frame_after=page.locator('.zr-upper').nth(5).evaluate("e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42")
  page.mouse.up();page.wait_for_timeout(250)
  values=page.evaluate("()=>{recording=false;return frames}")
  gaps=sorted([values[i][0]-values[i-1][0] for i in range(1,len(values))])
  assert w.get_attribute('data-start')=='32' and w.get_attribute('data-end')=='86'
  assert min(y for t,y in values)<-0.2 and max(y for t,y in values)>-7.5,(width,values)
  assert abs(frame_after-frame_before)<8
  assert float(page.locator('.zr-upper').nth(5).evaluate("e=>new DOMMatrixReadOnly(getComputedStyle(e).transform).m42"))==-8
  print(width,'frames',len(values),'p95',gaps[int(len(gaps)*.95)],'max',max(gaps),'before',frame_before,'after',frame_after,flush=True)
  page.close()
 b.close()
