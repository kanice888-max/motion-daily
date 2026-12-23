"""Real Countercut review: build first; temporary hosts + actual trial pages. No screenshot assets in repo."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess, time, os, json, shutil
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist';F=D/'countercut-contract';F.mkdir(exist_ok=True);OUT=Path(os.environ.get('REVIEW_DIR','/tmp/md-countercut-review'));OUT.mkdir(exist_ok=True)
BASE='http://127.0.0.1:8801'
STYLE='body{font:16px system-ui;margin:24px;color:#26302c;background:#fff}*{box-sizing:border-box}main{max-width:760px;margin:auto}h1{font:650 45px system-ui;letter-spacing:-.045em}aside{width:240px;background:#202b27;color:#f1efe5;padding:12px;--md-accent:#eff178}.host-row{display:flex;align-items:center;gap:8px;font-weight:600;flex-wrap:wrap}.value{font-size:26px;font-weight:700}button{font:inherit}'
def page(body,extra=""):return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>'+STYLE+'</style>'+extra+'<main>'+body+'</main>'
(F/'host.tsx').write_text('''import {useState} from "react";import {createRoot} from "react-dom/client";
import {Countercut} from "../../trials/countercut/Countercut";
function Host(){const [v,setV]=useState(2486.25);const [w,setW]=useState(-12.3);return <><header>Actual account summary</header><h1>Revenue <Countercut value={v} precision={2}/></h1><button id="a" onClick={()=>setV(1002.8)}>Update revenue</button><button id="negative" onClick={()=>setV(-1002.8)}>Negative revenue</button><aside><div className="host-row">Delta <span className="value"><Countercut value={w} precision={1} locale="de-DE"/></span><span>%</span></div><button id="b" onClick={()=>setW(-5.8)}>Update delta</button></aside><button id="empty" onClick={()=>setV(NaN)}>Unavailable</button></>}
createRoot(document.getElementById("mount")!).render(<Host/>);''')
subprocess.run([str(ROOT/'node_modules/.bin/esbuild'),str(F/'host.tsx'),'--bundle','--jsx=automatic','--outfile='+str(F/'host.js')],check=True,cwd=ROOT)
(F/'react.html').write_text(page('<div id=mount></div>','<link rel=stylesheet href="host.css"><script defer src="host.js"></script>'))
(F/'html.html').write_text(page('''<header>Actual account summary</header><h1>Revenue <md-countercut id=big data-props='{"value":2486.25,"precision":2}'></md-countercut></h1><button id=a>Update revenue</button><button id=negative>Negative revenue</button><aside><div class=host-row>Delta <span class=value><md-countercut id=small data-props='{"value":-12.3,"precision":1,"locale":"de-DE"}'></md-countercut></span><span>%</span></div><button id=b>Update delta</button></aside><button id=empty>Unavailable</button><script>const big=document.querySelector('#big'),small=document.querySelector('#small');document.querySelector('#a').onclick=()=>big.setProps({value:1002.8,precision:2});document.querySelector('#negative').onclick=()=>big.setProps({value:-1002.8,precision:2});document.querySelector('#b').onclick=()=>small.setProps({value:-5.8,precision:1,locale:'de-DE'});document.querySelector('#empty').onclick=()=>big.setProps({value:NaN});</script>''','<link rel=stylesheet href="../trials/countercut/embed.css"><script defer src="../trials/countercut/embed.js"></script>'))
server=subprocess.Popen(['python','-m','http.server','8801','--directory',str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.7)
errors=[];results=[]
def state(root,value,timeout=1500):
 root.locator('.cc-sr').wait_for()
 root.page.wait_for_function('(v)=>Array.from(document.querySelectorAll(".cc-sr")).some(e=>e.textContent===v)',arg=value,timeout=timeout)
 assert root.locator('.cc-sr').inner_text()==value
def stable(root):
 root.page.wait_for_function('Array.from(document.querySelectorAll(".cc-digit")).every(e=>e.dataset.moving==="false")',timeout=2500)
def check_aligned(root):
 for cell in root.locator('.cc-digit').all():
  coords=cell.locator('.cc-track').evaluate_all('els=>els.map(e=>new DOMMatrix(getComputedStyle(e).transform).m42)')
  assert max(coords)-min(coords)<.08,coords
  # At rest, each reel stops on a complete glyph, not between two glyphs.
  h=cell.bounding_box()['height']
  assert abs(coords[0]/h-round(coords[0]/h))<.08,(coords,h)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage'])
  for w in (1440,390):
   for mode in ('index.html','demo.html'):
    ctx=b.new_context(viewport={'width':w,'height':900},has_touch=w==390,is_mobile=w==390,reduced_motion='reduce' if w==390 else 'no-preference')
    q=ctx.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
    q.goto(BASE+'/trials/countercut/'+mode);root=q.locator('.md-countercut').first;root.wait_for()
    state(root,'2,486');stable(root);check_aligned(root);root.screenshot(path=str(OUT/f'{w}-{mode}-default.png'))
    button=q.locator('[data-preset="跨位上升"]');button.click();state(root,'3,000')
    if w==1440:
     assert root.locator('.cc-digit[data-moving=true]').count()>=1
     q.wait_for_timeout(100);root.screenshot(path=str(OUT/f'{w}-{mode}-motion.png'))
    # Reverse during motion, then change duration while digit animation in flight.
    q.locator('[data-preset="快速下降"]').click();state(root,'982')
    q.locator('#edit-duration').focus();q.keyboard.press('End')
    stable(root);check_aligned(root);root.screenshot(path=str(OUT/f'{w}-{mode}-end.png'))
    q.locator('[data-preset="归零"]').click();state(root,'0');stable(root);check_aligned(root)
    q.locator('#lab-reset').click();state(root,'2,486');stable(root)
    q.locator('#lab-replay').click();q.wait_for_timeout(60);state(root,'2,486');stable(root);check_aligned(root)
    assert q.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
    assert root.locator('.cc-display').get_attribute('aria-hidden')=='true'
    assert root.locator('button,input').count()==0
    assert q.locator('#edit-value').input_value()=='2486'
    q.locator('#theme-toggle').click();assert root.is_visible()
    root.screenshot(path=str(OUT/f'{w}-{mode}-theme.png'))
    results.append((w,mode,'PASS'));ctx.close()
  for w in (1080,390):
   for mode in ('react','html'):
    ctx=b.new_context(viewport={'width':w,'height':850},has_touch=w==390,reduced_motion='reduce' if w==390 else 'no-preference')
    q=ctx.new_page();q.on('pageerror',lambda e:errors.append(str(e)));q.goto(BASE+'/countercut-contract/'+mode+'.html')
    roots=q.locator('.md-countercut');roots.first.wait_for();assert roots.count()==2
    x,y=roots.first,roots.nth(1);state(x,'2,486.25');state(y,'-12,3');stable(x);check_aligned(x);check_aligned(y)
    q.locator('#a').click();state(x,'1,002.80');state(y,'-12,3');q.locator('#b').click();state(y,'-5,8')
    stable(x);check_aligned(x);check_aligned(y)
    y0=x.bounding_box()['y'];q.locator('#negative').click();state(x,'-1,002.80');stable(x);assert abs(x.bounding_box()['y']-y0)<1.5;check_aligned(x)
    q.screenshot(path=str(OUT/f'host-{w}-{mode}.png'),full_page=True)
    assert q.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    q.locator('#empty').click();state(x,'—');state(y,'-5,8');assert w!=1080 or abs(x.bounding_box()['y']-y0)<1.5
    if mode=='html':
     # Direct embed with no React page dependencies, external props mid-motion, no old value retained.
     q.locator('#big').evaluate("e=>e.setProps({value:9999,precision:0,duration:800})");q.wait_for_timeout(45)
     q.locator('#big').evaluate("e=>e.setProps({value:12,precision:0,duration:280})");state(x,'12');stable(x);check_aligned(x)
     # Update offscreen: finite animation must settle and show the actual new value on return.
     q.locator('#big').evaluate("e=>{e.style.display='none';e.setProps({value:-1234.5,precision:1,locale:'de-DE',duration:220})}")
     q.wait_for_timeout(350);q.locator('#big').evaluate("e=>e.style.display=''");state(x,'-1.234,5');stable(x);check_aligned(x)
     q.locator('#big').evaluate("e=>e.remove()");assert roots.count()==1
    results.append((w,mode,'PASS'));ctx.close()
  # Frame timestamps and rapid direction changes under normal motion.
  q=b.new_page(viewport={'width':1000,'height':700})
  q.goto(BASE+'/trials/countercut/demo.html');root=q.locator('.md-countercut');root.wait_for();stable(root)
  frames=q.evaluate("""async()=>{const w=document.querySelector("md-countercut");const trace=[];let t0=performance.now();return await new Promise(resolve=>{let did1=false,did2=false;const tick=t=>{let el=w.querySelector(".cc-digit:last-child .cc-track");if(!el)el=w.querySelector(".cc-track");if(el)trace.push([t,new DOMMatrix(getComputedStyle(el).transform).m42]);if(!did1&&t-t0>=80){did1=true;w.setProps({value:2499,duration:420})}if(!did2&&t-t0>=150){did2=true;w.setProps({value:2495,duration:420})}if(t-t0<850)requestAnimationFrame(tick);else resolve(trace)};requestAnimationFrame(tick)})}""")
  state(root,'2,495');stable(root);check_aligned(root)
  dt=[frames[i][0]-frames[i-1][0] for i in range(1,len(frames))]
  stats={'frames':len(frames),'p95_ms':round(sorted(dt)[int((len(dt)-1)*.95)],2),'max_ms':round(max(dt),2)}
  assert len(frames)>20 and stats['p95_ms']<45,stats
  q.locator('md-countercut').evaluate("e=>e.setProps({value:9864,duration:800})");q.wait_for_timeout(90);q.emulate_media(reduced_motion='reduce');state(root,'9,864');stable(root);check_aligned(root)
  q.close();b.close();print('Frame sample',stats,flush=True)
 print(results,'errors',errors,flush=True);assert len(results)==8 and not errors
 (OUT/'results.json').write_text(json.dumps({'results':results,'frame_sample':stats,'errors':errors},indent=2))
finally:
 server.terminate();shutil.rmtree(F,ignore_errors=True)
