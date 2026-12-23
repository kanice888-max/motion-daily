"""Real gallery interaction, state isolation and baseline visual geometry."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys, os, http.server, functools, threading
root=Path(__file__).resolve().parents[1]
output=Path(sys.argv[1] if len(sys.argv)>1 else "/tmp/md-gallery-quick")
output.mkdir(exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
def serve(directory):
 server=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(Quiet,directory=str(directory)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 return f"http://127.0.0.1:{server.server_port}"
base=serve(root/"dist")
old=serve(sys.argv[2]) if len(sys.argv)>2 else None
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/tmp/chromium"),args=["--no-sandbox"])
 for width in (1440,390):
  for theme in ("light","dark"):
   ctx=browser.new_context(viewport={"width":width,"height":1000},has_touch=width==390,is_mobile=width==390)
   page=ctx.new_page()
   errors=[]
   page.on("pageerror",lambda e:errors.append(str(e)))
   page.goto(base+"/docs/",wait_until="domcontentloaded")
   if theme=="dark":page.locator("#theme-toggle").click()
   for slug in ("line-reveal","ink-register","pulse-stamp"):
    row=page.locator("#work-"+slug)
    row.scroll_into_view_if_needed()
    stage=row.locator(".gallery-demo")
    stage.locator(".md-"+slug).wait_for()
    assert stage.get_attribute("data-loaded")=="true"
    form=row.locator(".gallery-quick")
    assert form.locator(".quick-group").is_enabled()
    page.wait_for_timeout(950)
    row.screenshot(path=str(output/f"{slug}-{width}-{theme}-default.png"))
    subject=stage.locator(".md-"+slug)
    box=subject.bounding_box()
    assert box and box["width"]>0
    if old:
     before=ctx.new_page()
     before.goto(old+"/docs/",wait_until="domcontentloaded")
     oldrow=before.locator("#work-"+slug)
     oldrow.scroll_into_view_if_needed()
     original=oldrow.locator(".md-"+slug)
     original.wait_for()
     oldbox=original.bounding_box()
     assert abs(box["width"]-oldbox["width"])<1 and abs(box["height"]-oldbox["height"])<1,(slug,box,oldbox)
     before.close()
    if slug=="line-reveal":
     replay=form.get_by_role("button",name="重播")
     replay.click()
     page.wait_for_function("document.querySelector('#work-line-reveal .md-lr-layers').childElementCount>0")
     assert subject.evaluate("e=>e.getAnimations({subtree:true}).length")>=2
     row.screenshot(path=str(output/f"{slug}-{width}-{theme}-playing.png"),animations="allow")
     replay.click()
     page.wait_for_function("document.querySelector('#work-line-reveal .md-lr-layers').childElementCount===0")
     assert subject.inner_text().strip()=="Good things\ntake time."
    elif slug=="ink-register":
     slider=form.get_by_role("slider",name="错位距离")
     slider.focus()
     slider.press("Home")
     page.wait_for_function("document.querySelector('#work-ink-register .md-ink-register').style.getPropertyValue('--register-offset')==='0px'")
     assert form.locator("output").inner_text()=="0px"
     slider.press("End")
     page.wait_for_function("document.querySelector('#work-ink-register .md-ink-register').style.getPropertyValue('--register-offset')==='24px'")
     assert form.locator("output").inner_text()=="24px"
     slider.press("ArrowLeft")
     assert slider.input_value()=="23"
     if width==390:
      slider.tap(position={"x":10,"y":slider.bounding_box()["height"]/2})
      assert float(slider.input_value())<23
      slider.focus();slider.press("End");slider.press("ArrowLeft")
     assert subject.locator(".ir-top").inner_text()=="OFF\nREGISTER"
     assert subject.locator(".ir-mark").count()==2
    else:
     slider=form.get_by_role("slider",name="进度")
     slider.focus()
     slider.press("End")
     page.wait_for_function("document.querySelector('#work-pulse-stamp .ps-center').textContent==='100%'")
     slider.press("Home")
     page.wait_for_function("document.querySelector('#work-pulse-stamp .ps-center').textContent==='0%'")
     status_box=form.locator(".quick-options").bounding_box()
     for label,status,center in [("成功","success","✓"),("失败","error","!"),("等待","waiting","·"),("进行中","working","0%")]:
      form.get_by_role("radio",name=label).check()
      page.wait_for_function("(v)=>document.querySelector('#work-pulse-stamp .md-pulse-stamp').dataset.status===v",arg=status)
      assert subject.locator(".ps-center").inner_text()==center
      assert slider.is_visible()==(status=="working")
      newbox=form.locator(".quick-options").bounding_box()
      assert abs(newbox["x"]-status_box["x"])<1 and abs(newbox["y"]-status_box["y"])<2,(status,status_box,newbox)
     assert stage.locator(".ps-showcase>strong").inner_text()=="Publishing"
    row.screenshot(path=str(output/f"{slug}-{width}-{theme}-changed.png"))
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   # An existing direct interaction remains direct and does not gain a redundant strip.
   crest=page.locator("#work-crest");crest.scroll_into_view_if_needed()
   crest.locator(".gallery-demo").wait_for()
   slider=crest.get_by_role("slider");slider.wait_for()
   assert not crest.locator(".gallery-quick").count()
   slider.focus();prev=slider.get_attribute("aria-valuenow");slider.press("Home")
   assert slider.get_attribute("aria-valuenow")=="0" or slider.input_value()=="0"
   # Filters preserve the chosen preview state.
   page.locator(".category-tab[data-category=type]").click()
   assert page.locator("#work-ink-register .gallery-quick input").input_value()=="23"
   page.locator(".category-tab[data-category='']").click()
   assert not errors,errors
   ctx.close()
   print("PASS",width,theme,flush=True)
 # Reduced motion never animates the text, but replay still works.
 page=browser.new_page(reduced_motion="reduce")
 page.goto(base+"/docs/")
 row=page.locator("#work-line-reveal");row.scroll_into_view_if_needed()
 row.locator(".md-line-reveal").wait_for();row.get_by_role("button",name="重播").click()
 assert row.locator(".md-lr-layers").evaluate("e=>e.childElementCount")==0
 # Inventory all 28 formal gallery previews, test loading and report controls.
 for collection in ("docs","muse"):
  page.goto(base+"/"+collection+"/")
  page.wait_for_selector(".gallery-item")
  for row in page.locator(".gallery-item").all():
   row.scroll_into_view_if_needed()
   stage=row.locator(".gallery-demo")
   stage.locator("xpath=./*[not(contains(@class,'demo-loading'))]").first.wait_for()
   page.wait_for_function("(id)=>document.querySelector('#'+id+' .gallery-demo').dataset.loaded==='true'",arg=row.get_attribute("id"),timeout=10000)
   direct=stage.locator("button,input,select,textarea,[role=slider],[tabindex='0'],a[href]").count()
   quick=row.locator(".gallery-quick").count()
   assert direct or quick,row.get_attribute("id")
   print(collection,row.get_attribute("id"),"direct controls",direct,"quick",quick,flush=True)
 browser.close()
