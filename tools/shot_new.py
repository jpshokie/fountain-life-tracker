import sys, json
from playwright.sync_api import sync_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else "http://127.0.0.1:8766/"
TAG=sys.argv[2] if len(sys.argv)>2 else "local"
OUT="/workspace/fountain-life-site/screenshots-compare/"
res={}
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for name,w,h,dsf in [("phone",390,844,2),("desktop",1280,900,1)]:
        ctx=b.new_context(viewport={"width":w,"height":h},device_scale_factor=dsf)
        pg=ctx.new_page(); errs=[]
        pg.on("pageerror",lambda e:errs.append(str(e)))
        pg.goto(BASE+"index.html",wait_until="networkidle"); pg.wait_for_timeout(1200)
        pg.screenshot(path=OUT+f"new-{TAG}-{name}-top.png")
        top0=pg.evaluate("document.getElementById('daybar').getBoundingClientRect().top")
        pg.mouse.wheel(0,900); pg.wait_for_timeout(600)
        top1=pg.evaluate("document.getElementById('daybar').getBoundingClientRect().top")
        sy=pg.evaluate("scrollY")
        pg.screenshot(path=OUT+f"new-{TAG}-{name}-scrolled.png")
        # tap first visible Taken
        btns=pg.locator(".taken")
        n=btns.count()
        btns.nth(2).scroll_into_view_if_needed(); btns.nth(2).click(); pg.wait_for_timeout(300)
        pg.screenshot(path=OUT+f"new-{TAG}-{name}-after-tap.png")
        txt=pg.locator(".taken.is-on").first.inner_text()
        pct=pg.inner_text("#adhPct"); cnt=pg.inner_text("#adhCount")
        pg.reload(wait_until="networkidle"); pg.wait_for_timeout(800)
        on_after=pg.locator(".taken.is-on").count(); pct2=pg.inner_text("#adhPct")
        pg.evaluate("scrollTo(0,0)"); pg.screenshot(path=OUT+f"new-{TAG}-{name}-after-reload.png")
        # tap again to undo
        pg.locator(".taken.is-on").first.click(); pg.wait_for_timeout(200)
        undone=pg.locator(".taken.is-on").count()
        # re-tap one for the history screenshot
        pg.locator(".taken").nth(0).click(); pg.wait_for_timeout(200)
        pg.goto(BASE+"history.html",wait_until="networkidle"); pg.wait_for_timeout(600)
        pg.screenshot(path=OUT+f"new-{TAG}-{name}-history.png")
        hist=pg.locator(".hday").count()
        res[name]=dict(cards=n,daybar_top_before=top0,daybar_top_after_scroll=top1,scrollY=sy,taken_text=txt,pct_after_tap=pct,count=cnt,on_after_reload=on_after,pct_after_reload=pct2,undone_on=undone,history_days=hist,errors=errs)
        ctx.close()
    b.close()
print(json.dumps(res,indent=1))
