"""Build first; Python playwright + CHROMIUM_BIN (default /tmp/chromium).
Creates separate React and HTML host examples only inside dist, then removes them."""
from pathlib import Path
import json,os,subprocess,time,shutil,html
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
D=ROOT/'dist'; FIX=D/'dec23-test'; FIX.mkdir(exist_ok=True); OUT=Path(os.environ.get('REVIEW_DIR','/tmp/md-dec23-review'));OUT.mkdir(exist_ok=True)
DATA=json.loads((ROOT/'tests/dec23-ten-fixtures.json').read_text()); PORT=8790;BASE=f'http://127.0.0.1:{PORT}'
STYLE="""body{margin:14px;background:#f8f6f0;color:#20201b;font:16px system-ui}*{box-sizing:border-box}header{font-size:18px;border-bottom:1px solid #ccc;padding:8px 0 14px}main{display:grid;gap:20px;max-width:760px;margin:20px auto}article.host{width:100%;padding:10px 0}aside.host{width:min(260px,100%);padding:10px;background:#ebe9e2;border:1px solid #ccc}h2{font-size:17px;margin:0 0 10px}.work{width:100%;min-width:0;--md-radius:8px}aside .work{--md-radius:0px;--md-surface:#282d35;--md-fg:#f6f1e3;--md-accent:#e9b95b;--md-border:#808184}button{font:inherit}footer{border-top:1px solid #ccc;padding-top:10px}"""
def cls(slug):return 'PleatSplit' if slug=='vector-pad' else ''.join(x.title() for x in slug.split('-'))
def shell(extra,body):return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'+STYLE+'</style>'+extra+'<header>Field studio / component integration</header>'+body+'<footer>Independent host</footer>'
imports='\n'.join(f'import {{{cls(d["slug"])}}} from "../../trials/{d["slug"]}/{cls(d["slug"])}";' for d in DATA)
maps=','.join(f'"{d["slug"]}":{cls(d["slug"])}' for d in DATA)
(FIX/'fixture.tsx').write_text(imports+'\nimport {createRoot} from "react-dom/client";\nconst C:any={'+maps+'};const config='+json.dumps(DATA,ensure_ascii=False)+';const slug=new URLSearchParams(location.search).get("slug");const one=config.find(x=>x.slug===slug)!;const Widget=C[one.slug]; const other=new URLSearchParams(location.search).get("layout")==="b";const raw=other?one.b:one.a;const props=slug==="vector-pad"?{style:{height:180},defaultValue:raw.defaultValue,leftContent:<div style={{padding:6,background:"#e9e8df",height:"100%"}}><label>Title <input style={{width:"100%"}} defaultValue="Harbor"/></label></div>,rightContent:<article style={{padding:6,background:"#dfe8e2",height:"100%"}}>Independent host content</article>}:raw;const event=(value:any)=>{document.body.dataset.event=JSON.stringify(value)};createRoot(document.getElementById("mount")!).render(<main>{other?<><h2>Settings / detail</h2><aside className="host"><h2>Utility module</h2><div className="work"><Widget {...props} onChange={event}/></div></aside><section>Independent content</section></>:<article className="host"><h2>Primary content</h2><div className="work"><Widget {...props} onChange={event}/></div></article>}</main>);')
subprocess.run([str(ROOT/'node_modules/.bin/esbuild'),str(FIX/'fixture.tsx'),'--bundle','--jsx=automatic','--outfile='+str(FIX/'fixture.js')],check=True,cwd=ROOT)
(FIX/'react.html').write_text(shell('<link rel=stylesheet href="fixture.css"><script defer src="fixture.js"></script>','<div id=mount></div>'))
for d in DATA:
 slug=d['slug'];tag='md-pleat-split' if slug=='vector-pad' else 'md-'+slug
 for k in ['a','b']:
  sample=json.dumps(d[k],ensure_ascii=False,separators=(',',':'))
  if slug=='vector-pad':
   props={'defaultValue':d[k]['defaultValue'],'style':{'height':180}};sample=json.dumps(props,separators=(',',':'))
   widget=f"""<{tag} data-props='{html.escape(sample,quote=True)}'><div slot=left style="padding:6px;background:#e9e8df;height:100%"><label>Title <input style="width:100%" value="Harbor"></label></div><article slot=right style="padding:6px;background:#dfe8e2;height:100%">Independent host content</article></{tag}>"""
  else:widget=f'<{tag} data-props=\'{html.escape(sample,quote=True)}\'></{tag}>'
  host=f'<main><article class=host><h2>Primary content</h2><div class=work>{widget}</div></article></main>' if k=='a' else f'<main><h2>Settings / detail</h2><aside class=host><h2>Utility module</h2><div class=work>{widget}</div></aside><section>Independent content</section></main>'
  event=f'<script>document.addEventListener("{d["event"]}",e=>document.body.dataset.event=JSON.stringify(e.detail.value))</script>' if d['event'] else ''
  (FIX/f'{slug}-{k}.html').write_text(shell(f'<link rel=stylesheet href="../trials/{slug}/embed.css"><script defer src="../trials/{slug}/embed.js"></script>',host+event))
server=subprocess.Popen(['python','-m','http.server',str(PORT),'--directory',str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.7)
errors=[];results=[]
def click(loc,mobile=False):
 if mobile:loc.tap()
 else:loc.click()
def core(page,slug,mobile=False,host=False):
 root=page.locator('.md-'+slug).first;root.wait_for();root.scroll_into_view_if_needed()
 if slug=='ink-register':
  assert root.locator('.ir-top').inner_text()
  top=root.locator('.ir-top').evaluate('e=>[e.offsetWidth,e.offsetHeight]');under=root.locator('.ir-under').evaluate('e=>[e.offsetWidth,e.offsetHeight]');assert top==under and root.locator('.ir-mark svg').count()==4
  if not host:
   page.locator('#edit-offset').focus();page.keyboard.press('End');assert page.locator('#edit-offset').input_value()=='24'
   page.wait_for_timeout(70);assert root.evaluate("e=>e.style.getPropertyValue('--register-offset')")=='24px'
 elif slug=='latch-switch':
  btn=root;before=btn.get_attribute('aria-checked')
  if mobile:click(btn,True)
  else:btn.focus();page.keyboard.press('Space')
  assert btn.get_attribute('aria-checked')!=before
 elif slug=='hinge-nav':
  trigger=root.locator('.hn-trigger');
  if trigger.get_attribute('aria-expanded')=='false':click(trigger,mobile)
  assert trigger.get_attribute('aria-expanded')=='true'
  # pick another enabled destination
  btn=root.locator('.hn-list button:not([disabled])').first
  click(btn,mobile);assert trigger.get_attribute('aria-expanded')=='false'
  click(trigger,mobile);page.keyboard.press('Escape');assert trigger.get_attribute('aria-expanded')=='false';click(trigger,mobile)
 elif slug=='margin-note':
  btn=root.locator('button');first=btn.get_attribute('aria-expanded');click(btn,mobile);assert btn.get_attribute('aria-expanded')!=first
  click(btn,mobile);assert btn.get_attribute('aria-expanded')==first
  if first!='true':click(btn,mobile)
 elif slug=='crop-gate':
  assert root.locator('img').evaluate('e=>e.complete&&e.naturalWidth>0')
  choices=root.locator('button')
  a=root.locator('.cg-window').evaluate("e=>e.style.width+' '+e.style.height")
  target=choices.last
  if mobile:target.tap()
  else:target.focus();page.keyboard.press('Space')
  assert target.get_attribute('aria-pressed')=='true'
  assert root.locator('.cg-window').evaluate("e=>e.style.width+' '+e.style.height")!=a
 elif slug=='prism-glass':
  assert root.locator('.pg-rays i').count()==9
  if not host:
   page.locator('#edit-angle').focus();page.keyboard.press('End');page.wait_for_timeout(80)
   assert root.evaluate("e=>e.style.getPropertyValue('--prism-angle')")=='90deg'
 elif slug=='vector-pad':
  grip=root.get_by_role('separator');before=int(grip.get_attribute('aria-valuenow'))
  grip.focus();page.keyboard.press('Home');page.wait_for_timeout(50)
  a=root.locator('.ps-left').bounding_box()['width']
  maxval=int(grip.get_attribute('aria-valuemax'));page.keyboard.press('End');assert int(grip.get_attribute('aria-valuenow'))==maxval
  assert root.locator('.ps-left').bounding_box()['width']>a
  if mobile:grip.tap()
  else:
   g=grip.bounding_box();f=root.locator('.ps-frame').bounding_box()
   page.mouse.move(g['x']+g['width']/2,g['y']+g['height']/2);page.mouse.down();page.mouse.move(f['x']+f['width']*.3,g['y']+g['height']/2,steps=8);page.mouse.up()
   assert int(grip.get_attribute('aria-valuemin'))<=int(grip.get_attribute('aria-valuenow'))<=max(32,int(grip.get_attribute('aria-valuemin')))
  assert root.locator('button,output').count()==0
  if host:
   root.locator('.ps-left input').fill('Changed title');assert root.locator('.ps-left input').input_value()=='Changed title'
   assert 'Independent host content' in root.locator('.ps-right').inner_text()
 elif slug=='scroll-shutter':
  sc=root.locator('.ss-scroll');sc.focus();page.keyboard.press('End');page.wait_for_timeout(240)
  assert root.locator('.ss-bar>span').nth(1).inner_text()=='100%'
  page.keyboard.press('Home');page.wait_for_timeout(240);assert root.locator('.ss-bar>span').nth(1).inner_text()=='0%'
 elif slug=='pulse-stamp':
  assert root.get_attribute('data-status')
  if not host:
   page.locator('input[name="status"][value="success"]').check();page.wait_for_timeout(100)
   assert root.get_attribute('data-status')=='success'
   assert root.locator('.ps-notches i[data-lit=true]').count()==24
 elif slug=='slope-ledger':
  assert root.locator('.sl-row').count()>=1
  assert root.locator('.sl-row svg').count()==root.locator('.sl-row').count()
 if host and slug in ['latch-switch','hinge-nav','margin-note','crop-gate','vector-pad']:assert page.locator('body').get_attribute('data-event') is not None
 page.wait_for_timeout(130)
 assert root.bounding_box()['width']>0
 return root
def page_context(browser,width,mobile,reduce):
 ctx=browser.new_context(viewport={'width':width,'height':900},has_touch=mobile,is_mobile=mobile,reduced_motion='reduce' if reduce else 'no-preference')
 page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 return ctx,page
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox','--disable-gpu'])
  for d in DATA:
   slug=d['slug']
   if os.environ.get("ONLY") and slug not in os.environ["ONLY"].split(","):continue
   try:
    for width,mobile in [(1440,False),(390,True)]:
     for variant in ['','demo.html']:
      ctx,page=page_context(b,width,mobile,mobile);page.goto(BASE+f'/trials/{slug}/'+variant)
      root=core(page,slug,mobile);root.screenshot(path=str(OUT/f'{slug}-{width}-{variant or "react"}.png'))
      page.locator("#theme-toggle").click();assert root.is_visible()
      assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(slug,width,variant)
      if not variant and page.locator('[data-example]').count():
       page.locator('[data-example]').click();page.wait_for_timeout(120);assert page.locator('.md-'+slug).count()==1
      if page.locator('#lab-reset').count():page.locator('#lab-reset').click()
      ctx.close()
    for layout,width,mobile in [('a',1080,False),('b',360,True)]:
     for variant in ['react','html']:
      ctx,page=page_context(b,width,mobile,mobile)
      path=f'react.html?slug={slug}&layout={layout}' if variant=='react' else f'{slug}-{layout}.html'
      page.goto(BASE+'/dec23-test/'+path);root=core(page,slug,mobile,True)
      root.screenshot(path=str(OUT/f'{slug}-host-{layout}-{variant}.png'))
      assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
      ctx.close()
    results.append([slug,'PASS'])
   except Exception as e:
    import traceback;traceback.print_exc();results.append([slug,'FAIL',str(e)]);print(slug,'FAIL',str(e),flush=True)
    try:ctx.close()
    except:pass
   print(results[-1],flush=True)
  b.close()
 print('Browser errors:',errors,flush=True)
 (OUT/'results.json').write_text(json.dumps(dict(results=results,errors=errors),ensure_ascii=False,indent=2))
 assert all(r[1]=='PASS' for r in results) and not errors
finally:
 server.terminate();shutil.rmtree(FIX,ignore_errors=True)
