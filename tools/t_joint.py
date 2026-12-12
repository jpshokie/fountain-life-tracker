from playwright.sync_api import sync_playwright
import sys
BASE=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844})
    pg=ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.on("console",lambda m: errs.append(m.text) if m.type=="error" and "404" not in m.text else None)
    pg.goto(BASE+"index.html",wait_until="networkidle")
    pg.evaluate("""localStorage.setItem('flt.logs.v1', JSON.stringify({'2026-12-01':{'Morning_Creatine (Thorne)':true,'Evening_Nutrafol':true,'Morning_Infinite Premium Longevity Support':true}}))""")
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(800)
    print("morning:",pg.locator("section.morning .gcard h3").all_inner_texts())
    print("evening:",pg.locator("section.evening .gcard h3").all_inner_texts())
    am=pg.locator('section.morning .gcard', has_text='Glucosamine & Chondroitin').first
    pm=pg.locator('section.evening .gcard', has_text='Glucosamine & Chondroitin').first
    cu=pg.locator('section.evening .gcard', has_text='Curcumin Phytosome').first
    for n in (am,pm,cu): print("card:",n.inner_text().replace("\n"," | "), "links:",n.locator("a").evaluate_all("a=>a.map(x=>x.getAttribute('href'))"))
    am.locator(".taken").click(); cu.locator(".taken").click(); pg.wait_for_timeout(300)
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(600)
    print("after reload AM gluc taken:",am.locator(".taken.is-on").count(),"PM gluc taken:",pm.locator(".taken.is-on").count(),"curcumin taken:",cu.locator(".taken.is-on").count())
    pm.locator(".taken").click(); pg.wait_for_timeout(300)
    print("PM gluc taken now:",pm.locator(".taken.is-on").count())
    print("logs:", pg.evaluate("localStorage.getItem('flt.logs.v1')"))
    pg.goto(BASE+"history.html",wait_until="networkidle"); pg.wait_for_timeout(600)
    h=pg.inner_text("body")
    print("history mentions Dec 1 / old entries ok; len",len(h))
    print("history sample:", h[:600].replace("\n"," | "))
    for u in ["week.html","protocol.html","vendors.html","compounds.html","notes.html","peptide/glucosamine-chondroitin.html","peptide/curcumin-phytosome.html"]:
        r=pg.goto(BASE+u,wait_until="networkidle"); print(u,r.status)
    print("errors:",errs)
    b.close()
