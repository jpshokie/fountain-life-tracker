from playwright.sync_api import sync_playwright
OUT="/workspace/fountain-life-site/screenshots-compare/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for name,w,h in [("phone",390,844),("desktop",1280,900)]:
        ctx=b.new_context(viewport={"width":w,"height":h},device_scale_factor=2 if w<500 else 1)
        pg=ctx.new_page(); msgs=[]
        pg.on("console",lambda m:msgs.append(m.text))
        pg.goto("http://127.0.0.1:8801/fountain-life-tracker/",wait_until="networkidle"); pg.wait_for_timeout(2500)
        pg.screenshot(path=OUT+f"old-replit-{name}-top.png")
        pg.screenshot(path=OUT+f"old-replit-{name}-full.png",full_page=True)
        pg.mouse.wheel(0,700); pg.wait_for_timeout(500)
        pg.screenshot(path=OUT+f"old-replit-{name}-scrolled.png")
        open(OUT+f"old-{name}.html","w").write(pg.content())
        print(name,msgs[:3])
    b.close()
