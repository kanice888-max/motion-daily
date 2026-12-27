"""Revision Pick: run against a built Motion Daily site using Chromium.
CHROMIUM_BIN=/path/to/chromium python tests/revision-pick.py http://127.0.0.1:4173/
"""
from os import environ
from sys import argv
from playwright.sync_api import sync_playwright, expect

base = argv[1].rstrip("/") + "/"
def checked(component, value):
    expect(component.locator("input:checked")).to_have_attribute("value", value)
    expect(component.locator(".rp-row[data-selected=true] input")).to_have_attribute("value", value)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=environ.get("CHROMIUM_BIN"), args=["--no-sandbox"])
    for width in (1440, 390):
        for theme in ("light", "dark"):
            page = browser.new_page(viewport={"width": width, "height": 900}, has_touch=width==390)
            page.add_init_script(f"localStorage.setItem('motion-daily-theme','{theme}')")
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            for route in ("docs/", "revision-pick/", "revision-pick/demo.html"):
                assert page.goto(base + route).ok
                c = page.locator(".rp-control").first
                c.wait_for()
                checked(c, "revision")
                c.locator(".rp-row").first.click()
                checked(c, "original")
                c.locator("input").first.focus()
                page.keyboard.press("ArrowDown")
                checked(c, "revision")
                assert c.evaluate("e=>e.scrollWidth<=e.clientWidth+1")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
            assert not errors, errors
            page.close()

    page = browser.new_page(viewport={"width":390,"height":900},reduced_motion="reduce")
    page.goto(base+"revision-pick/demo.html")
    el = page.locator("md-revision-pick").first
    el.locator(".rp-control").wait_for()
    el.evaluate("""e=>{
        window.events=[];
        e.addEventListener("revision-pick-change",v=>events.push(v.detail.value));
        e.setProps({original:"Take the red book to the old room.",revision:"Take the blue book to the new room.",value:"original"})
    }""")
    c=el.locator(".rp-control")
    expect(c.locator(".rp-row").first.locator(".rp-change")).to_have_text(["red","old"])
    expect(c.locator(".rp-row").last.locator(".rp-change")).to_have_text(["blue","new"])
    for _ in range(2):
        c.locator(".rp-row").last.click()
        checked(c,"original")
    assert page.evaluate("events")==["revision","revision"]
    el.evaluate("e=>e.setProps({...e.props,value:'revision'})")
    checked(c,"revision")
    el.evaluate("e=>e.setProps({original:'red '.repeat(600),revision:'blue '.repeat(600)},true)")
    expect(c.locator(".rp-limit")).to_have_text("长文本仅对照，不标记差异")
    expect(c.locator(".rp-change")).to_have_count(0)
    el.evaluate("e=>e.setProps({original:'',revision:'New <section> & content'},true)")
    expect(c.locator(".rp-limit")).to_have_count(0)
    expect(c.locator(".rp-empty")).to_have_text("空文本")
    expect(c.locator(".rp-text").last).to_have_text("New <section> & content")
    page.close()
    browser.close()
    print("Revision Pick: gallery, detail, HTML, themes, keyboard, disjoint diff, controlled retry, long and empty values passed")
