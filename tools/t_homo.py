from playwright.sync_api import sync_playwright
import sys
BASE=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_context(viewport={"width":390,"height":844}).new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(BASE+"index.html",wait_until="networkidle")
    pg.evaluate("""localStorage.setItem('flt.logs.v1', JSON.stringify({'2026-12-01':{'Morning_Homocysteine Supreme':true,'Morning_Creatine (Thorne)':true}}))""")
    for d in ["2026-12-21","2026-12-22","2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-27"]:
        pg.goto(BASE+"index.html?d="+d,wait_until="networkidle"); pg.wait_for_timeout(300)
        # navigate with prev/next if needed
    pg.goto(BASE+"index.html",wait_until="networkidle"); pg.wait_for_timeout(500)
    print("URL",pg.url)
    print("today heading:",pg.locator(".db-left h2").inner_text(), pg.locator(".dnum").inner_text())
    prev=pg.locator("button[aria-label*='rev'], .db-nav button").first
    nxt=pg.locator(".db-nav button").nth(1)
    res=[]
    for i in range(3): prev.click(); pg.wait_for_timeout(250)
    for i in range(7):
        day=pg.locator(".db-left h2").inner_text()
        m=pg.locator("section.morning .gcard h3").all_inner_texts()
        res.append((day,"Homocysteine" if any("Homocysteine" in x for x in m) else "-", len(m)))
        nxt.click(); pg.wait_for_timeout(250)
    print(res)
    # go to a MWF day and take Homocysteine
    for i in range(4): prev.click(); pg.wait_for_timeout(200)
    nxt.click(); pg.wait_for_timeout(250)
    print("now:",pg.locator(".db-left h2").inner_text())
    c=pg.locator("section.morning .gcard",has_text="Homocysteine Supreme").first
    print("card:",c.inner_text().replace("\n"," | "))
    c.locator(".taken").click(); pg.wait_for_timeout(300)
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(500)
    for i in range(4): prev.click(); pg.wait_for_timeout(200)
    print("after reload", pg.locator(".db-left h2").inner_text(), "Homocysteine taken:", pg.locator("section.morning .gcard",has_text="Homocysteine Supreme").first.locator(".taken.is-on").count())
    print("logs:",pg.evaluate("localStorage.getItem('flt.logs.v1')"))
    for u in ["week.html","protocol.html","peptide/homo.html","compounds.html","history.html"]:
        r=pg.goto(BASE+u,wait_until="networkidle"); print(u,r.status)
    print("errors",errs); b.close()
