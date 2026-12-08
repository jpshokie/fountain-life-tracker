from playwright.sync_api import sync_playwright
import sys
BASE=sys.argv[1]
OUT="/workspace/fountain-life-site/screenshots-compare/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(BASE+"index.html?date=2026-12-07",wait_until="networkidle")
    pg.evaluate("""localStorage.setItem('flt.logs.v1', JSON.stringify({'2026-12-01':{'Morning_HGH':true,'Evening_Nutrafol':true}}))""")
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(800)
    print("day:",pg.inner_text("#dayName"))
    print("morning:",pg.locator("section.morning .gcard h3").all_inner_texts())
    n=pg.locator("section.morning .gcard", has_text="MIC + B12").first
    print("card:", n.inner_text().replace("\n"," | "))
    print("mixing links:", n.locator(".lk.mix").count(), "vendor link:", n.locator("a.vendor-link").count())
    n.scroll_into_view_if_needed(); pg.screenshot(path=OUT+"mic-monday-list.png")
    n.locator(".taken").click(); pg.wait_for_timeout(300)
    pg.reload(wait_until="networkidle"); pg.wait_for_timeout(600)
    print("after reload taken:", n.locator(".taken.is-on").count(), n.locator(".taken").inner_text().replace("\n"," "))
    pg.goto(BASE+"index.html?date=2026-12-10",wait_until="networkidle"); pg.wait_for_timeout(500)
    print("thursday:",pg.inner_text("#dayName"), "mic cards:", pg.locator(".gcard", has_text="MIC + B12").count())
    print("logs:", pg.evaluate("localStorage.getItem('flt.logs.v1')"))
    pg.goto(BASE+"history.html",wait_until="networkidle"); print("history days:", pg.locator(".hday").count())
    print("errors:",errs)
    b.close()
