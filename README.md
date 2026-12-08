# Fountain Life Tracker (static site)

Static site (plain HTML/CSS/JS, no build step on the host). Publish directory: `site/`.

- Today page (home): sticky date/adherence bar, Morning/Evening dose cards with a big "Taken" toggle (saved in localStorage with a timestamp). Paused items are left out of the daily list.
- History page: per-day taken/missed + %, Export/Import JSON. History saves on the device (browser localStorage) only.
- Regimen data extracted verbatim from the Grok Bot "Fountain Life Tracker" Page: `source/regimen-data.json`.
- Regenerate HTML: `node tools/build.mjs` (writes into `site/`). Styles/scripts live in `site/assets/`.
