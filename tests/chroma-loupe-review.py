from pathlib import Path
from playwright.sync_api import sync_playwright
import os, subprocess, tempfile, threading, http.server, functools, json, time
root=Path(__file__).resolve().parents[1]
dist=root/'dist'; route=os.getenv('CHROMA_ROUTE','chroma-loupe' if (dist/'chroma-loupe/index.html').exists() else 'trials/chroma-loupe'); trial=dist/route
# Two actual structurally different hosts: standalone product-photo picker and narrow sidebar
# with external color result and button. Both consume public Props, and both run with React
# and ordinary custom-element HTML, without component edits or private CSS overrides.
react_entry=root/'trials/chroma-loupe/.review-host.tsx'
react_entry.write_text('''import React,{useState} from 'react';import{createRoot}from'react-dom/client';import{ChromaLoupe}from'./ChromaLoupe';
function Host(){const [result,set]=useState('');const [second,setSecond]=useState(true);return <main><h1>Palette research</h1><section><ChromaLoupe src="/assets/photos/citrus.webp" alt="Citrus" defaultPoint={{x:.35,y:.54}} onChange={s=>set(JSON.stringify(s))}/><output id="result">{result}</output></section><aside><h2>Material comparison</h2><button id="unmount" onClick={()=>setSecond(!second)}>Toggle secondary</button>{second&&<ChromaLoupe src="/assets/photos/harbor.webp" alt="Harbor" defaultPoint={{x:.72,y:.61}} style={{"--md-ring":"#2B2A32","--md-pill":"#26262D","--md-fg":"#fff"} as React.CSSProperties}/>}</aside></main>}createRoot(document.getElementById('root')!).render(<Host/>);''')
try:
 subprocess.run(['node','-e','require("esbuild").buildSync({entryPoints:["trials/chroma-loupe/.review-host.tsx"],bundle:true,outfile:process.argv[1],jsx:"automatic"})',str(trial/"review-react.js")],cwd=root,check=True)
finally:react_entry.unlink(missing_ok=True)
common='''<meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>body{margin:0;padding:16px;background:#f1efe7;font:16px Arial}main{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,240px);gap:22px;align-items:start;max-width:850px;margin:auto}h1{grid-column:1/-1}section,aside{min-width:0}aside{background:#22242a;color:white;padding:12px;box-sizing:border-box}md-chroma-loupe{display:block;}output{display:block;overflow-wrap:anywhere;font:12px monospace;margin-top:9px} @media(max-width:580px){main{grid-template-columns:1fr}aside{max-width:240px}}</style>'''
(trial/'review-react.html').write_text(common+'<link rel="stylesheet" href="review-react.css"><div id="root"></div><script src="review-react.js"></script>')
(trial/'review-plain.html').write_text(common+'''<link rel="stylesheet" href="embed.css"><script defer src="embed.js"></script><main><h1>Palette research</h1><section><md-chroma-loupe id="primary" data-props='{"src":"/assets/photos/citrus.webp","alt":"Citrus","defaultPoint":{"x":0.35,"y":0.54}}'></md-chroma-loupe><output id="result"></output></section><aside><h2>Material comparison</h2><button id="unmount">Toggle secondary</button><div id="secondary"><md-chroma-loupe data-props='{"src":"/assets/photos/harbor.webp","alt":"Harbor","defaultPoint":{"x":0.72,"y":0.61},"style":{"--md-ring":"#2B2A32","--md-pill":"#26262D","--md-fg":"#fff"}}'></md-chroma-loupe></div></aside></main><script>let div=document.querySelector("#secondary"),saved=div.innerHTML;document.querySelector("#unmount").onclick=()=>div.innerHTML=div.innerHTML?"":saved;document.querySelector("#primary").addEventListener("color-change",e=>document.querySelector("#result").textContent=JSON.stringify(e.detail.value));</script>''')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(dist)));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}/{route}/'
reviewdir=Path(os.getenv('REVIEW_DIR','/tmp/chroma-review'));reviewdir.mkdir(exist_ok=True)
def color_at(page,button,x,y):
 return button.evaluate('''(b,p)=>{let i=b.querySelector('img'), c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;let ct=c.getContext('2d');ct.drawImage(i,0,0);let data=ct.getImageData(Math.round(p.x*(c.width-1)),Math.round(p.y*(c.height-1)),1,1).data;return '#'+[...data.slice(0,3)].map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}''',{'x':x,'y':y})
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_BIN','/tmp/chromium'),headless=True,args=['--no-sandbox'])
 results=[]
 for endpoint in ['index.html','demo.html','review-react.html','review-plain.html']:
  for width in [1440,390]:
   mobile=width==390
   ctx=b.new_context(viewport={'width':width,'height':900},has_touch=mobile,is_mobile=mobile,device_scale_factor=1)
   page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+endpoint)
   button=page.locator('.chl-surface').first;button.wait_for()
   page.wait_for_function("()=>document.querySelector('.chl-value')?.textContent?.startsWith('#')")
   val=button.locator('.chl-value')
   assert button.locator('.chl-lens svg rect').count()==51
   before=val.inner_text()
   page.screenshot(path=str(reviewdir/f'{endpoint}-{width}-initial.png'),full_page=True)
   button.scroll_into_view_if_needed();box=button.bounding_box()
   x,y=.24,.53
   target={'x':box['x']+box['width']*x,'y':box['y']+box['height']*y}
   expected=color_at(page,button,x,y)
   if mobile:
    cdp=ctx.new_cdp_session(page)
    cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[target]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':box['x']+box['width']*.39,'y':box['y']+box['height']*.32}]})
    cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[target]})
    page.wait_for_timeout(100)
    assert button.locator('.chl-layer').evaluate('(el)=>el.classList.contains("is-active")')
    cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
   else:
    page.mouse.move(target['x'],target['y']);page.mouse.down()
    page.mouse.move(box['x']+box['width']*.62,box['y']+box['height']*.28,steps=5)
    page.mouse.move(target['x'],target['y'],steps=5)
    page.wait_for_timeout(120)
    assert button.locator('.chl-layer').evaluate('(el)=>el.classList.contains("is-active")')
    page.screenshot(path=str(reviewdir/f'{endpoint}-{width}-active.png'),full_page=True)
    page.mouse.up()
   page.wait_for_timeout(120)
   if endpoint.startswith('review-'):
    actual=json.loads(page.locator('#result').inner_text());assert actual['hex']==color_at(page,button,actual['x'],actual['y'])
   # allow coordinate rounding at pointer boundary, compare to visible marker's actual normalized point
   coords=button.locator('.chl-marker').evaluate('(el)=>({x:parseFloat(el.style.left)/100,y:parseFloat(el.style.top)/100})')
   assert val.inner_text()==color_at(page,button,coords['x'],coords['y']), (endpoint,width,val.inner_text(),coords)
   selected=val.inner_text();button.focus();page.keyboard.press('Shift+ArrowRight');page.keyboard.press('Escape');page.wait_for_timeout(60);assert val.inner_text()==selected
   page.keyboard.press('ArrowLeft');page.keyboard.press('Enter');page.wait_for_timeout(50)
   page.emulate_media(reduced_motion='reduce');assert button.locator('.chl-lens').evaluate('(el)=>getComputedStyle(el).transitionDuration')=='0s'
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
   if endpoint.startswith('review-'):
    other=page.locator('.chl-surface').nth(1)
    assert other.locator('.chl-value').is_visible()
    page.locator('#unmount').click();assert page.locator('.chl-surface').count()==1
    page.locator('#unmount').click();page.wait_for_function("()=>document.querySelectorAll('.chl-value').length===2")
    assert page.locator('.chl-surface').count()==2
   assert not errors,errors
   page.screenshot(path=str(reviewdir/f'{endpoint}-{width}-end.png'),full_page=True)
   results.append((endpoint,width,'PASS'));ctx.close()
 print(json.dumps(results,ensure_ascii=False))
 b.close()
srv.shutdown()
