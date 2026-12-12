from playwright.sync_api import sync_playwright
import sys,re
BASE=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.on("console",lambda m: errs.append(m.text) if m.type=="error" and "404" not in m.text else None)
    for u in ["index.html","week.html","mixing.html","reserve.html","compounds.html","notes.html","vendors.html","protocol.html","history.html","peptide/cagrilintide.html","peptide/ghk-cu.html","peptide/glutathione.html","peptide/nad-plus.html"]:
        r=pg.goto(BASE+u,wait_until="networkidle"); pg.wait_for_timeout(400)
        t=pg.evaluate("document.body.textContent")
        stale=re.findall(r"(?i)not yet confirmed|confirm the vial|under 3 mL|if the vial holds|larger sterile vial\.",t)
        print(u,r.status,"stale:",stale,"confirmed mentions:",len(re.findall("onfirmed",t)))
    print("errors:",errs)
    b.close()
