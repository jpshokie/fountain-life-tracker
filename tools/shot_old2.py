from playwright.sync_api import sync_playwright
import re
OUT="/workspace/fountain-life-site/screenshots-compare/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":390,"height":844},device_scale_factor=2)
    pg=ctx.new_page()
    pg.goto("http://127.0.0.1:8801/fountain-life-tracker/peptide/hgh",wait_until="networkidle"); pg.wait_for_timeout(2000)
    pg.screenshot(path=OUT+"old-replit-phone-intel.png",full_page=True)
    h=pg.content(); b2=h[h.index('<main'):]
    b2=re.sub(r'<path[^>]*>|<line[^>]*>|<circle[^>]*>|<rect[^>]*>|<polyline[^>]*>','',b2); b2=re.sub(r'<svg[^>]*>','<svg>',b2)
    print(b2[:5000])
    b.close()
