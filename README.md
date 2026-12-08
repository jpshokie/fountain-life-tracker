# Fountain Life Tracker (static site)

Static site (plain HTML/CSS/JS, no build needed on the host). Publish directory: `site/`.

- Regimen data extracted verbatim from the Grok Bot "Fountain Life Tracker" Page: `source/regimen-data.json`
  (original page source: `source/regimen-canvas-source.txt`).
- Regenerate pages: `node tools/build.mjs` (writes into `site/`).
- Check-offs and pause switches are saved in the browser (localStorage). No secrets, no server.
