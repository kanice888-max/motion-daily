"""Historical Dot catalog: same real controls in both entries, two datasets, host themes."""
import json,os,re,sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
base=sys.argv[1].rstrip('/')+'/'
data=[x for x in json.loads(Path('catalog.json').read_text()) if x['collection']=='dot']
specs=[
('crest','.md-crest','components/inputs/crest'),('tuck-card','.md-tuck','trials/dot-check'),('frame-shift','.md-slots','components/inputs/frame-shift'),('dot-paragraph-loom','.loom','trials/dot-ten/paragraph-loom'),('dot-sweep-select','.sweep','trials/dot-ten/sweep-select'),('dot-rail-atlas','.atlas','trials/dot-ten/rail-atlas'),('dot-peel-ticket','.peel','trials/dot-ten/peel-ticket'),('dot-proof-lens','.md-image-drop','components/media/dot-proof-lens'),('dot-light-rake','.md-veil','components/fx/dot-light-rake'),('dot-orbit-order','.md-priority','components/physics/dot-orbit-order'),('dot-depth-chronicle','.md-reader','components/scroll/dot-depth-chronicle'),('dot-trace-receipt','.trace','trials/dot-ten/trace-receipt'),('dot-range-echo','.md-planner','components/data/dot-range-echo')]
shots=Path('/tmp/reuse-review');shots.mkdir(exist_ok=True)
def examples(src):
 s=(Path(src)/'demo.tsx').read_text()
 return json.loads(s.split('const examples=',1)[1].split(' as Parameters',1)[0])
def central(page,w,slug,touch):
 def click(loc):loc.tap() if touch else loc.click()
 if slug=='crest':
  e=w.get_by_role('slider');a=int(e.input_value());e.press('ArrowRight');assert int(e.input_value())==a+1
 elif slug=='tuck-card':
  initial=w.get_attribute('data-archived');click(w.get_by_role('button',name='Archive' if initial=='false' else 'Restore',exact=True));expect(w).to_have_attribute('data-archived','true' if initial=='false' else 'false')
 elif slug=='frame-shift':
  click(w.locator('.ts-days button').last)
  click(w.locator('input:enabled').last)
  assert w.locator('input:checked').count()==1
 elif slug.endswith('paragraph-loom'):
  w.get_by_role('slider').press('Home');expect(w).to_have_attribute('data-cols','12')
  click(w.get_by_role('button',name='Justify'));expect(w).to_have_attribute('data-justify','true')
 elif slug.endswith('sweep-select'):
  old=int(w.get_attribute('data-selected'));button=w.locator('[data-sweep-index]').first;selected=button.get_attribute('aria-pressed')=='true';button.press('Space');expect(w).to_have_attribute('data-selected',str(old+(-1 if selected else 1)));click(w.get_by_role('button',name='Undo'));expect(w).to_have_attribute('data-selected',str(old))
 elif slug.endswith('rail-atlas'):
  click(w.locator('.atlas-panel').last);expect(w).to_have_attribute('data-active',str(w.locator('.atlas-panel').count()-1));w.get_by_role('slider').press('ArrowLeft')
 elif slug.endswith('peel-ticket'):
  w.get_by_role('slider').press('End');expect(w).to_have_attribute('data-open','100');click(w.get_by_role('button',name='Fold'));expect(w).to_have_attribute('data-open','0')
 elif slug.endswith('proof-lens'):
  w.locator('input').set_input_files('brand/apple-touch-icon.png')
  expect(w.locator('img')).to_be_visible()
  click(w.get_by_role('button',name='移除图片'))
  expect(w.locator('img')).to_have_count(0)
 elif slug.endswith('light-rake'):
  click(w.locator('button').first);expect(w.locator('code')).to_be_visible()
  w.locator('button').first.press('Escape');expect(w.locator('code')).to_have_count(0)
 elif slug.endswith('orbit-order'):
  first=w.locator('li').first
  before=first.get_attribute('data-id')
  click(first.locator('button').last)
  assert w.locator('li').nth(1).get_attribute('data-id')==before
 elif slug.endswith('depth-chronicle'):
  e=w.locator('.sr-tabs button').last;click(e);expect(e).to_have_attribute('aria-current','true')
 elif slug.endswith('trace-receipt'):
  e=w.locator('.trace-name').first;click(e);expect(e).to_have_attribute('aria-expanded','true');expect(e.locator('xpath=../..').locator('.trace-detail').first).to_be_visible()
  buttons=w.locator('.trace-action')
  if buttons.count():click(buttons.first)
 elif slug.endswith('range-echo'):
  click(w.locator('input:enabled').first)
  expect(w.get_by_role('status')).to_contain_text('预计释放')
  click(w.get_by_role('button'));expect(w.locator('input:checked')).to_have_count(0)
def fit(page,w,width):
 assert w.bounding_box()['width']<=width+1
 assert page.evaluate('document.documentElement.scrollWidth')<=width+1
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM_BIN'],args=['--no-sandbox'])
 for width,touch in [(1440,False),(390,True),(320,True)]:
  page=b.new_page(viewport={'width':width,'height':900},has_touch=touch,is_mobile=touch,reduced_motion='reduce' if touch else 'no-preference')
  err=[];page.on('pageerror',lambda e:err.append(str(e)))
  for slug,sel,src in specs:
   two=examples(src)[1]
   for suffix in ('','demo.html'):
    assert page.goto(base+slug+'/'+suffix,wait_until='networkidle').status==200,slug
    w=page.locator('#demo').locator(sel);w.wait_for();fit(page,w,width)
    if not suffix:w.screenshot(path=str(shots/f'{slug}-{width}-first.png'))
    central(page,w,slug,touch);fit(page,w,width)
    if suffix:
     tag=re.match(r'<([a-z\-]+)',next(x['element'] for x in data if x['slug']==slug)).group(1)
     page.locator(tag).evaluate('(e,p)=>e.props=p',two)
     page.wait_for_timeout(140)
    else:page.get_by_role('button',name='Switch example').click();page.wait_for_timeout(140)
    fit(page,w,width);central(page,w,slug,touch);fit(page,w,width)
    if not suffix:w.screenshot(path=str(shots/f'{slug}-{width}-second.png'))
    assert not err,err
    print('PASS',width,slug,suffix or 'React',flush=True)
  page.close()
 # Independent host with all 13, ordinary embed, test narrow and CSS variable overrides.
 dest=Path('dist/reuse-host.html')
 markup='<!doctype html><meta charset=utf-8><style>body{font:16px Arial;background:#eee;margin:12px}h1{color:purple}.host{margin:20px auto;width:540px}.theme{--md-surface:#282d38;--md-fg:#f5f5f5;--md-accent:#a9b6da;--md-border:#7b8496;--md-radius:4px;--md-on-accent:#1d2533}</style><h1>Host</h1>'
 for x in data:
  slug=x['slug'];markup+=f'<link rel=stylesheet href="{slug}/embed.css"><script defer src="{slug}/embed.js"></script><div class=host>{x["element"]}</div>'
 dest.write_text(markup)
 try:
  page=b.new_page(viewport={'width':1200,'height':900},reduced_motion='reduce')
  page.goto(base+'reuse-host.html',wait_until='networkidle')
  assert page.locator('h1').evaluate('e=>getComputedStyle(e).color')=='rgb(128, 0, 128)'
  for width in (540,390,320,260):
   page.locator('.host').evaluate_all('(els,w)=>els.forEach(e=>e.style.width=w+"px")',width)
   page.wait_for_timeout(200)
   for slug,sel,src in specs:
    w=page.locator(sel).first;host=w.locator('xpath=ancestor::div[contains(@class,"host")]')
    assert w.bounding_box()['width']<=width+1,(slug,width)
    assert host.evaluate('e=>e.scrollWidth<=e.clientWidth+1'),(slug,width,host.evaluate('e=>[e.scrollWidth,e.clientWidth]'))
    if width==260:w.screenshot(path=str(shots/f'{slug}-host260.png'))
   print('PASS host',width,flush=True)
  page.locator('.host').evaluate_all('(els)=>els.forEach(e=>e.classList.add("theme"))')
  for slug,sel,src in specs:page.locator(sel).first.screenshot(path=str(shots/f'{slug}-theme.png'))
  assert page.locator('h1').evaluate('e=>getComputedStyle(e).color')=='rgb(128, 0, 128)'
  print('PASS theme and host isolation',flush=True)
 finally:dest.unlink(missing_ok=True)
 b.close()
