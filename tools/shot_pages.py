import sys, json, os
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8766/"
TAG=sys.argv[2] if len(sys.argv)>2 else "local"
OUT="/workspace/fountain-life-site/screenshots-compare/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,accept_downloads=True)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    # click the Mixing link on first card (HGH), land on anchor
    pg.goto(BASE+"index.html",wait_until="networkidle")
    pg.locator(".lk.mix").first.click(); pg.wait_for_load_state("networkidle"); pg.wait_for_timeout(600)
    print("after mixing click:",pg.url)
    pg.screenshot(path=OUT+f"new-{TAG}-phone-mixing-anchor.png")
    pg.goto(BASE+"index.html",wait_until="networkidle")
    pg.locator(".name-link").first.click(); pg.wait_for_load_state("networkidle"); pg.wait_for_timeout(600)
    print("after name click:",pg.url)
    pg.screenshot(path=OUT+f"new-{TAG}-phone-info.png")
    for n in ["week","protocol","history"]:
        pg.goto(BASE+n+".html",wait_until="networkidle"); pg.wait_for_timeout(500); pg.screenshot(path=OUT+f"new-{TAG}-phone-{n}.png")
    # export/import round trip
    pg.goto(BASE+"index.html",wait_until="networkidle")
    pg.locator(".taken").nth(1).click(); pg.wait_for_timeout(200)
    pg.goto(BASE+"history.html",wait_until="networkidle")
    with pg.expect_download() as d: pg.click("#exportBtn")
    path=OUT+"export-test.json"; d.value.save_as(path)
    data=json.load(open(path)); print("export keys",list(data.keys()),"days",len(data["logs"]))
    # new context = other device
    ctx2=b.new_context(viewport={"width":390,"height":844}); p2=ctx2.new_page()
    p2.goto(BASE+"history.html",wait_until="networkidle")
    before=p2.locator(".hday").count()
    p2.on("dialog",lambda dl:dl.accept())
    p2.set_input_files("#importFile",path); p2.wait_for_timeout(500)
    print("import: days before",before,"after",p2.locator(".hday").count(),"msg:",p2.inner_text("#ioMsg"))
    p2.set_input_files("#importFile",{"name":"bad.json","mimeType":"application/json","buffer":b'{"x":1}'}); p2.wait_for_timeout(300)
    print("bad import msg:",p2.inner_text("#ioMsg"))
    print("errors",errs)
    os.remove(path)
    b.close()
