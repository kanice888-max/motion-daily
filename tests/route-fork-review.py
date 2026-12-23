"""Actual browser smoke for Route Fork; run against a built dist server."""
import os, sys, json, math
from playwright.sync_api import sync_playwright
base=os.getenv("MOTION_BASE","http://127.0.0.1:8765")
screens=os.getenv("MOTION_SCREENSHOTS","/tmp/route-fork-review")
os.makedirs(screens,exist_ok=True)
second={"label":"Publish environment","items":[{"id":"dev","label":"Development","detail":"Only your team"},{"id":"preview","label":"Preview","detail":"Shareable preview URL"},{"id":"production","label":"Production","detail":"Public release","disabled":True}],"defaultValue":"dev"}
long_data={"label":"跨地区发布配置 International environment routing","items":[{"id":"a","label":"跨区域高速配送 — very long delivery destination label","detail":"Shipping destinations for geographically distributed customers"},{"id":"b","label":"第二个选项","detail":"Extended international service description; details wrap rather than clip"},{"id":"c","label":"Unavailable","disabled":True}],"defaultValue":"a"}
def selected(page):
    return page.locator('.rf input:checked').get_attribute('value')
def aligned(page):
    page.wait_for_timeout(320)
    return page.locator('.rf').evaluate("""el=>{const sel=el.querySelector('[data-selected=true]');const svg=el.querySelector('svg');const cy=Number(el.querySelector('.rf-tip').getAttribute('cy'));return Math.abs(cy-(sel.getBoundingClientRect().top-svg.getBoundingClientRect().top+sel.getBoundingClientRect().height/2))<1}""")
def check_fit(page, loc='.rf'):
    assert page.locator(loc).evaluate("el=>el.scrollWidth<=el.clientWidth+2")
    assert page.locator(loc).evaluate("el=>[...el.querySelectorAll('.rf-copy,.rf-label,.rf-detail')].every(x=>x.scrollWidth<=x.clientWidth+1)")
def main():
    with sync_playwright() as p:
        args={'args':['--no-sandbox']}
        if os.getenv("CHROMIUM"):args['executable_path']=os.environ['CHROMIUM']
        b=p.chromium.launch(**args)
        errors=[]
        count=0
        for width in (1440,390,320):
            for fmt in ("react","html"):
                c=b.new_context(viewport={"width":width,"height":860},has_touch=width<500)
                page=c.new_page();page.on("pageerror",lambda e:errors.append(str(e)))
                page.goto(f"{base}/route-fork/"+("demo.html" if fmt=="html" else ""))
                page.locator('.rf').wait_for()
                assert selected(page)=="express" and aligned(page)
                check_fit(page)
                page.locator('.rf').screenshot(path=f"{screens}/{width}-{fmt}-default.png")
                if fmt=="html":
                    page.evaluate("""()=>{window.events=[];document.querySelector('md-route-fork').addEventListener('route-change',e=>events.push(e.detail.value))}""")
                page.locator('.rf-option').first.click()
                assert selected(page)=="standard"
                page.wait_for_timeout(35)
                page.locator('.rf').screenshot(path=f"{screens}/{width}-{fmt}-motion.png",animations="allow")
                page.locator('.rf-option').last.click()
                page.locator('.rf-option').first.click()
                assert selected(page)=="standard" and aligned(page)
                page.locator('.rf input:checked').focus()
                page.keyboard.press("ArrowDown")
                assert selected(page)=="express" and aligned(page)
                page.locator('.rf').screenshot(path=f"{screens}/{width}-{fmt}-end.png")
                if width<500:
                    page.locator('.rf-option').last.tap()
                    assert selected(page)=="pickup" and aligned(page)
                if fmt=="html":
                    assert page.evaluate("events.slice(0,4)") == ["standard","pickup","standard","express"]
                    page.evaluate("(d)=>document.querySelector('md-route-fork').props=d",second)
                else:
                    page.get_by_role("button",name="Switch example").click()
                assert selected(page)=="dev" and aligned(page)
                page.locator('.rf-option').nth(1).click()
                assert selected(page)=="preview" and aligned(page)
                page.locator('.rf input:checked').focus();page.keyboard.press("ArrowDown")
                assert selected(page)=="dev" and aligned(page)
                assert page.locator('.rf input').last.is_disabled()
                check_fit(page)
                page.locator('.rf').screenshot(path=f"{screens}/{width}-{fmt}-alt.png")
                page.emulate_media(reduced_motion="reduce")
                page.locator('.rf-option').nth(1).click()
                assert selected(page)=="preview"
                page.wait_for_timeout(20)
                assert page.locator('.rf-tip').evaluate("el=>Math.abs(Number(el.getAttribute('cy'))-(el.closest('.rf').querySelector('[data-selected=true]').getBoundingClientRect().top-el.closest('svg').getBoundingClientRect().top+el.closest('.rf').querySelector('[data-selected=true]').getBoundingClientRect().height/2))<1")
                page.locator('.rf').evaluate("el=>el.parentElement.style.width='260px'")
                check_fit(page)
                if fmt=="html":
                    page.evaluate("(d)=>document.querySelector('md-route-fork').props=d",long_data)
                    page.wait_for_timeout(70);check_fit(page)
                    page.evaluate("""()=>{let w=document.querySelector('md-route-fork');w.style.cssText='display:block;width:260px;background:#171b20;--md-surface:#262e37;--md-fg:#f3f5f8;--md-border:#64717e;--md-accent:#96c9aa;--md-radius:4px;color:#f3f5f8'}""")
                    page.locator('.rf').screenshot(path=f"{screens}/{width}-{fmt}-dark-long.png")
                    page.evaluate("""()=>{let w=document.querySelector('md-route-fork');w.setProps({...w.props,value:'b',disabled:true});}""")
                    assert selected(page)=="b" and page.locator('.rf input').first.is_disabled()
                    before=page.evaluate("events.length");box=page.locator('.rf-option').first.bounding_box();page.mouse.click(box['x']+box['width']/2,box['y']+box['height']/2)
                    assert selected(page)=="b" and page.evaluate("events.length")==before
                    page.evaluate("""()=>{let w=document.querySelector('md-route-fork');w.props={label:'Empty',items:[],error:'No route is available'};}""")
                    assert page.locator('.rf-empty').inner_text()=="No available routes"
                    assert page.get_by_role("alert").inner_text()=="No route is available"
                count+=1;c.close()
        # Portable ordinary HTML with two independent instances, no React preloaded.
        page=b.new_page(viewport={"width":900,"height":800})
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.set_content(f'<link rel="stylesheet" href="{base}/route-fork/embed.css"><main style="display:flex;gap:20px"><div style="width:260px"><md-route-fork id="a"></md-route-fork></div><div style="width:300px"><md-route-fork id="b"></md-route-fork></div></main><button id="host" style="color:red">Host</button><script src="{base}/route-fork/embed.js"></script>')
        page.wait_for_function("customElements.get('md-route-fork')!==undefined")
        page.evaluate("(d)=>{for(const e of document.querySelectorAll('md-route-fork'))e.props=d;window.aEvents=0;window.bEvents=0;document.querySelector('#a').addEventListener('route-change',()=>aEvents++);document.querySelector('#b').addEventListener('route-change',()=>bEvents++)}",second)
        page.locator('#a .rf').wait_for();page.locator('#b .rf').wait_for()
        page.locator('#a .rf-option').nth(1).click()
        assert page.locator('#a input:checked').get_attribute('value')=="preview"
        assert page.locator('#b input:checked').get_attribute('value')=="dev"
        assert page.evaluate("[aEvents,bEvents]")==[1,0]
        assert page.locator('#host').evaluate("e=>getComputedStyle(e).color")=="rgb(255, 0, 0)"
        page.locator('#a .rf-option').first.click();page.evaluate("document.querySelector('#a').remove()")
        page.wait_for_timeout(350)
        assert page.locator('#b input:checked').get_attribute('value')=="dev"
        assert not errors,errors
        print(f"PASS {count} real React/HTML viewport combinations, two data sets, pointer/keyboard/touch, rapid reversal, reduced motion, narrow host, dark long data, disable/error/empty, callbacks and two independent HTML instances; no page errors.")
        b.close()
if __name__=="__main__":main()
