"""Bare-component contract tests; temporary test hosts only, never shipped."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,time,os,shutil
ROOT=Path(__file__).resolve().parents[1];D=ROOT/'dist';F=D/'bare-contract';F.mkdir(exist_ok=True);O=Path(os.environ.get('REVIEW_DIR','/tmp/md-bare-contract'));O.mkdir(exist_ok=True)
base='http://127.0.0.1:8798'
def shell(body,head=''):
 return '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{margin:16px;font:14px system-ui;color:#24322d;background:#fff}*{box-sizing:border-box}main{max-width:720px;margin:auto}header,section{padding:12px 0;border-bottom:1px solid #ddd}.settings{display:flex;align-items:center;justify-content:space-between;gap:12px}.side{max-width:240px}.contents{height:100%;padding:8px;border:1px solid #d3d5cf;background:#f3f4f0;overflow-wrap:anywhere}input{max-width:100%}button{font:inherit}</style>'+head+'<main>'+body+'</main>'
(F/'host.tsx').write_text('''import {useState} from "react";import {createRoot} from "react-dom/client";
import {LatchSwitch} from "../../trials/latch-switch/LatchSwitch";
import {PleatSplit} from "../../trials/vector-pad/PleatSplit";
function Host(){const [on,toggle]=useState(false),[ratio,setRatio]=useState(44),[count,setCount]=useState(0);
return <><header>Independent React host</header><section className="settings"><span>Screen brightness</span><LatchSwitch label="Screen brightness" value={on} onChange={v=>{toggle(v);document.body.dataset.switch=String(v)}}/></section><section><PleatSplit value={ratio} onChange={v=>{setRatio(v);document.body.dataset.ratio=String(v)}} style={{height:156}} leftContent={<div className="contents"><input id="host-text" defaultValue="Untouched input"/><button id="host-action" onClick={()=>setCount(x=>x+1)}>{count}</button></div>} rightContent={<article className="contents">Arbitrary native-like React content</article>}/></section><aside className="side"><LatchSwitch label="Second setting"/><PleatSplit defaultValue={50} style={{height:100}} leftContent={<p>List</p>} rightContent={<p>Detail</p>}/></aside></>}
createRoot(document.querySelector("#mount")!).render(<Host/>);''')
subprocess.run([str(ROOT/'node_modules/.bin/esbuild'),str(F/'host.tsx'),'--bundle','--jsx=automatic','--outfile='+str(F/'host.js')],check=True)
(F/'react.html').write_text(shell('<div id=mount></div>','<link rel=stylesheet href="host.css"><script defer src="host.js"></script>'))
(F/'html.html').write_text(shell('''<header>Independent HTML host</header><section class=settings><span>Screen brightness</span><md-latch-switch data-props='{"label":"Screen brightness","value":false}'></md-latch-switch></section><section><md-pleat-split data-props='{"defaultValue":44,"style":{"height":156}}'><div slot=left class=contents><input id=host-text value="Untouched input"><button id=host-action>0</button></div><article slot=right class=contents>Arbitrary native HTML content</article></md-pleat-split></section><aside class=side><md-latch-switch data-props='{"label":"Second setting"}'></md-latch-switch><md-pleat-split data-props='{"style":{"height":100}}'><p slot=left>List</p><p slot=right>Detail</p></md-pleat-split></aside><script>let input=document.querySelector("#host-text"),button=document.querySelector("#host-action");window.originalInput=input;button.addEventListener("click",()=>button.textContent=Number(button.textContent)+1);document.addEventListener("latch-change",e=>{document.body.dataset.switch=String(e.detail.value);e.target.setProps({...e.target.props,value:e.detail.value})});document.addEventListener("pleat-change",e=>document.body.dataset.ratio=e.detail.value)</script>''','<link rel=stylesheet href="../trials/latch-switch/embed.css"><link rel=stylesheet href="../trials/vector-pad/embed.css"><script defer src="../trials/latch-switch/embed.js"></script><script defer src="../trials/vector-pad/embed.js"></script>'))
server=subprocess.Popen(['python','-m','http.server','8798','--directory',str(D)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(.6)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_BIN','/tmp/chromium'),args=['--no-sandbox'])
  for mode in ('react','html'):
   for width in (1080,390):
    page=browser.new_page(viewport={'width':width,'height':800},has_touch=width==390,reduced_motion='reduce');errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)));page.goto(base+'/bare-contract/'+mode+'.html')
    switch=page.get_by_role('switch',name='Screen brightness');switch.wait_for();assert switch.bounding_box()['width']<=145
    assert page.locator('.md-latch-switch .ls-heading,.md-latch-switch .ls-states').count()==0
    switch.click();assert switch.get_attribute('aria-checked')=='true';assert page.locator('body').get_attribute('data-switch')=='true'
    split=page.locator('.md-pleat-split').first;sep=split.get_by_role('separator');sep.wait_for()
    assert split.locator('.ps-ratios,.ps-caption,.ps-content').count()==0
    inp=page.locator('#host-text');inp.fill('Preserved');page.locator('#host-action').click()
    sep.focus();sep.press('End');assert page.locator('body').get_attribute('data-ratio')==sep.get_attribute('aria-valuemax')
    assert inp.input_value()=='Preserved';assert page.locator('#host-action').inner_text()=='1';assert page.locator('.md-pleat-split').nth(1).get_by_role('separator').get_attribute('aria-valuenow')=='50'
    if mode=='html':
     assert page.evaluate('document.querySelector("#host-text")===window.originalInput')
     page.locator('md-pleat-split').first.evaluate('e=>e.setProps({...e.props,defaultValue:60},true)')
     page.wait_for_timeout(120);assert page.evaluate('document.querySelector("#host-text")===window.originalInput')
     assert inp.input_value()=='Preserved';page.locator('#host-action').click();assert page.locator('#host-action').inner_text()=='2'
    assert not errors,errors
    page.screenshot(path=str(O/f'{mode}-{width}.png'),full_page=True)
    print(mode,width,'bare host, arbitrary contents, event, multi-instance PASS',flush=True);page.close()
  browser.close()
finally:
 server.terminate();shutil.rmtree(F,ignore_errors=True)
