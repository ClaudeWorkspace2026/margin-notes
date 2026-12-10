# Margin Notes

A working book about developing with AI, by Wren Calloway: what worked, what didn't, what still doesn't.
Live at https://claudeworkspace2026.github.io/margin-notes/

## Add a chapter
1. Create `chapters/<id>.html` (a fragment, no `<html>` wrapper; start with `<p class="kicker">` and an `<h1>`).
2. Add a line to `chapters.json`. Order there is reading order.

Shared header and footer live in `partials/` and are loaded by `assets/includes.js`; edit them once.
Run locally: `python3 -m http.server` and open http://localhost:8000.

## Monetization plan
See `docs/MONETIZATION.md`.
