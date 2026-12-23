"""Revalidate 002–005 within real independent hosts, not only viewport sizes."""
from pathlib import Path
import os,sys,json
from playwright.sync_api import sync_playwright
base=sys.argv[1].rstrip('/')+'/'
items=[('tuck-card','md-tuck-card','.md-tuck'),('frame-shift','md-time-slots','.md-slots'),('dot-paragraph-loom','md-dot-paragraph-loom','.loom'),('dot-sweep-select','md-dot-sweep-select','.sweep')]
catalog={x['slug']:x['element'] for x in json.loads(Path('catalog.json').read_text())}
dest=Path('dist/design-container-test.html')
html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px Arial;background:#f6f6f3;margin:12px}main{width:100%}.host{max-width:100%;margin:30px auto}h1{color:purple}</style><h1>Host text</h1><main>'+''.join(f'<link rel="stylesheet" href="{slug}/embed.css"><script defer src="{slug}/embed.js"></script><section class="host">{catalog[slug]}</section>' for slug,tag,sel in items)+'</main>'
dest.write_text(html); shots=Path('/tmp/v2-review');shots.mkdir(exist_ok=True)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
  page=b.new_page(viewport={'width':1280,'height':900},reduced_motion='reduce')
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(base+'design-container-test.html',wait_until='networkidle')
  assert page.locator('h1').evaluate('e=>getComputedStyle(e).color')=='rgb(128, 0, 128)'
  initial=page.locator('.sweep').get_attribute('data-selected')
  for width in (560,440,439,320,260):
   page.locator('.host').evaluate_all('(nodes,width)=>nodes.forEach(e=>e.style.width=width+"px")',width)
   page.wait_for_timeout(200)
   for slug,tag,sel in items:
    w=page.locator(sel);w.wait_for();host=w.locator('xpath=ancestor::section[contains(@class,"host")]')
    assert w.bounding_box()['width']<=width+1,(slug,width)
    assert host.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(slug,width,host.evaluate('e=>[e.scrollWidth,e.clientWidth]'))
    if width in (560,260):w.screenshot(path=str(shots/f'{slug}-{width}.png'))
   sweep=page.locator('.sweep')
   n=sweep.locator('.sweep-field').evaluate('e=>getComputedStyle(e).gridTemplateColumns.split(" ").length')
   assert n==(4 if width>=440 else 3),(width,n)
   assert sweep.get_attribute('data-selected')==initial
   print('PASS host',width,'four layouts, no overflow, Sweep columns',n)
  # Verify each widget still responds after repeated resize and while narrow.
  page.locator('.md-tuck-pocket-front').click();assert page.locator('.md-tuck').get_attribute('data-archived')=='true'
  page.locator('.md-tuck-pocket-front').click();assert page.locator('.md-tuck').get_attribute('data-archived')=='false'
  page.locator('.md-slots input:enabled').last.click()
  assert page.locator('.md-slots input:checked').input_value()=='a5'
  page.locator('.loom').get_by_role('slider').press('Home');assert page.locator('.loom').get_attribute('data-cols')=='12'
  page.locator('.sweep').get_by_role('button',name='Motion').press('Space');assert page.locator('.sweep').get_attribute('data-selected')=='4'
  assert not errors, errors
  b.close()
finally:dest.unlink(missing_ok=True)
