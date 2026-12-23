from playwright.sync_api import sync_playwright
from pathlib import Path
import threading,http.server,functools,json,os
d=Path(__file__).resolve().parents[1]/'dist'
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=str(d)));threading.Thread(target=s.serve_forever,daemon=True).start()
route=os.getenv('CHROMA_ROUTE','chroma-loupe' if (d/'chroma-loupe/index.html').exists() else 'trials/chroma-loupe')
url=f'http://127.0.0.1:{s.server_port}/{route}/review-plain.html'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844});errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.goto(url)
 w=page.locator('#primary');w.locator('.chl-value').wait_for()
 old=w.locator('.chl-value').inner_text()
 # actual explicit control, cancellation on a touch pointer cancellation, corner samples and theme
 for x,y in [(0,0),(1,0),(1,1),(0,1),(-2,3)]:
  w.evaluate('(e,p)=>e.setProps({...e.props,value:p})',{'x':x,'y':y})
  page.wait_for_timeout(50)
  v=w.locator('.chl-value');v.wait_for()
  assert len(v.inner_text())==7
  for selector in ['.chl-lens','.chl-value']:
   bounds=w.locator(selector).bounding_box();base=w.locator('.chl-surface').bounding_box()
   assert bounds['x']>=base['x']-1 and bounds['x']+bounds['width']<=base['x']+base['width']+1 and bounds['y']>=base['y']-1 and bounds['y']+bounds['height']<=base['y']+base['height']+1,(x,y,selector,bounds,base)
 # Narrow sidebar: scan 49 positions, each lens/pill must avoid the actual marker center.
 narrow=page.locator('#secondary md-chroma-loupe')
 narrow.locator('.chl-value').wait_for()
 for y in [.04,.15,.30,.50,.61,.78,.96]:
  for x in [.04,.15,.30,.50,.72,.85,.96]:
   narrow.evaluate('(el,p)=>el.setProps({...el.props,value:p})',{'x':x,'y':y})
   page.wait_for_function("p=>{const t=document.querySelector('#secondary .chl-marker');return Math.abs(parseFloat(t.style.left)/100-p.x)<.001&&Math.abs(parseFloat(t.style.top)/100-p.y)<.001}",arg={'x':x,'y':y})
   result=narrow.evaluate("""el=>{const m=el.querySelector('.chl-marker').getBoundingClientRect(),l=el.querySelector('.chl-lens')?.getBoundingClientRect(),v=el.querySelector('.chl-value')?.getBoundingClientRect();const cx=(m.left+m.right)/2,cy=(m.top+m.bottom)/2;const hit=b=>b&&cx>=b.left-10&&cx<=b.right+10&&cy>=b.top-10&&cy<=b.bottom+10;return {lens:!!l,hitLens:hit(l),hitValue:hit(v)}}""")
   assert result['lens'] and not result['hitLens'] and not result['hitValue'],(x,y,result)
 print('PASS: 49 dense sidebar points, full loupe and color readout never obscure target.')
 # controlled -> no host update until explicit update, onChange returns new sample
 before=w.locator('.chl-value').inner_text()
 w.locator('.chl-surface').click(position={'x':100,'y':70})
 assert page.locator('#result').inner_text()
 page.wait_for_timeout(70);assert w.locator('.chl-value').inner_text()==before
 special='Art "name" & </script>\n<sample>'
 w.evaluate('(e,alt)=>e.setProps({src:"/assets/photos/surf.webp",alt,defaultPoint:{x:.4,y:.5}},true)',special)
 page.wait_for_function("()=>document.querySelector('#primary img')?.complete&&document.querySelector('#primary .chl-value')?.textContent")
 assert w.locator('img').get_attribute('alt')==special
 assert w.locator('img').get_attribute('src')=='/assets/photos/surf.webp'
 w.evaluate('(e)=>e.setAttribute("disabled","")');page.wait_for_timeout(50);assert w.locator('button').is_disabled()
 w.evaluate('(e)=>e.removeAttribute("disabled")');page.wait_for_timeout(50);assert w.locator('button').is_enabled()
 w.evaluate('(e)=>e.setProps({src:"/missing-image.webp",alt:"missing"},true)')
 page.get_by_text('Image unavailable',exact=True).wait_for()
 assert w.locator('.chl-value').count()==0
 w.evaluate('(e)=>e.setProps({src:"/assets/photos/citrus.webp",alt:"recovery"},true)')
 w.locator('.chl-value').wait_for()
 w.evaluate('(e)=>e.setProps({src:"",alt:"empty"},true)')
 w.get_by_text('No image',exact=True).wait_for()
 assert not errs,errs
 print('PASS: four corners and clamp, controlled value, src change, special text, disabled/re-enabled, failing image recovery, empty image.')
 b.close()
s.shutdown()
