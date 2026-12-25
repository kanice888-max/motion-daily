"""Measure the real zoom transition, interruption and final geometry."""
import functools,http.server,threading,os,statistics
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(root/"dist")));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),args=["--no-sandbox"])
 for surface in ("index.html","demo.html"):
  page=b.new_page(viewport={"width":1440,"height":950});page.goto(f"http://127.0.0.1:{s.server_port}/mosaic-dive/{surface}")
  w=page.locator(".md-mosaic").first;w.wait_for();page.wait_for_timeout(100)
  # Measure actual rAF intervals during a click (no sleeps before reading transform).
  page.evaluate("""()=>{window.samples=[];let last;const end=performance.now()+650;function tick(t){if(last) samples.push(t-last);last=t;if(t<end)requestAnimationFrame(tick)}requestAnimationFrame(tick)}""")
  w.locator('[data-id="photo"]').click();expect(w).to_have_attribute("data-path",'["photo"]')
  layer=w.locator(".md-mosaic-layer")
  assert layer.evaluate("e=>e.getAnimations().length")>=1
  assert layer.evaluate("e=>getComputedStyle(e).transform")!='none'
  page.wait_for_timeout(680)
  assert layer.evaluate("e=>getComputedStyle(e).transform")=='none'
  samples=page.evaluate("samples")
  p95=sorted(samples)[int(.95*(len(samples)-1))]
  print(surface,"samples",len(samples),"median",round(statistics.median(samples),2),"P95",round(p95,2),"ms",flush=True)
  # Interrupt active reverse zoom with immediate keyboard dive.
  back=w.get_by_role("button",name="Back to Studio assets");back.press("Enter")
  expect(w).to_have_attribute("data-path","[]")
  w.locator('[data-id="motion"]').press("Enter");expect(w).to_have_attribute("data-path",'["motion"]')
  w.get_by_role("button",name="Back to Studio assets").press("Enter")
  expect(w).to_have_attribute("data-path","[]")
  page.wait_for_timeout(430);assert layer.evaluate("e=>e.getAnimations().length")==0
  assert layer.evaluate("e=>getComputedStyle(e).transform")=="none"
  page.close()
 b.close()
