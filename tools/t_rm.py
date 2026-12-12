from playwright.sync_api import sync_playwright
import sys
BASE=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(BASE+"index.html",wait_until="networkidle")
    pg.evaluate("""localStorage.setItem('flt.logs.v1', JSON.stringify({'2026-12-11':{'Morning_Creatine (Thorne)':true,'Morning_HGH':true,'Morning_COQ10':true,'Morning_Vitamin D3 (Nature Made)':true}}))""")
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(800)
    print("day",pg.inner_text("#dayName"),"morning:",pg.locator("section.morning .gcard h3").all_inner_texts())
    print("evening:",pg.locator("section.evening .gcard h3").all_inner_texts())
    pg.locator("section.morning .taken").first.click(); pg.wait_for_timeout(300)
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(600)
    print("taken after reload:",pg.locator(".taken.is-on").count(), pg.inner_text("#adhCount"))
    print("logs:",pg.evaluate("localStorage.getItem('flt.logs.v1')"))
    pg.goto(BASE+"history.html",wait_until="networkidle"); pg.wait_for_timeout(500)
    print("history days:",pg.locator(".hday").count())
    t=pg.inner_text("#history"); print("history mentions COQ10:", "COQ10" in t)
    i=t.find("Dec 11"); print(t[i-5:i+300].replace("\n"," | "))
    for n in ["week","protocol","compounds","vendors"]:
        pg.goto(BASE+n+".html",wait_until="networkidle"); print(n,"COQ mentions:", pg.content().lower().count("coq"))
    print("errors:",errs)
    b.close()
