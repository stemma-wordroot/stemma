# Stemma Chrome extension

Double-click any English word on a page to see the roots it's built from.

- Version: 1.1.0 (see `manifest.json`)
- Store package: zip the contents of this folder (not the folder itself) and upload it in the Chrome Web Store developer dashboard. Raise `"version"` in `manifest.json` first.
- Server: calls the same Supabase function as the web app (`/functions/v1/stemma`).

## Files

| File | What it does |
| --- | --- |
| `manifest.json` | Extension settings, permissions, version |
| `background.js` | Talks to the server, caches cards, opens the welcome page on install |
| `content.js` | Listens for double-clicks on web pages and shows the card |
| `card.js` | Draws a word card (roots, meanings, Korean, Hanja, memory hook) |
| `popup.html`, `popup.js` | Toolbar popup: search, recent and saved words, settings |
| `welcome.html`, `welcome.js` | Page shown after install, with a practice sentence |
| `presets.js` | Built-in cards for the practice words, so first use works offline |
| `icons/`, `fonts/` | Icons and fonts (Inter, Manrope; licences included) |
