# Look at the games without a browser

`node tools/shots/shot.mjs <game|home> [--size 1280x800] [--frames 90] [--play script.mjs] [--out /tmp/shots] [--name x] [--scale 1]`

Runs the real app in jsdom with real canvases (Skia through `@napi-rs/canvas`), lets it play for `--frames` frames on a
virtual clock, then paints the page (canvases included) with WeasyPrint and writes `<out>/<game>.jpg`. It also prints any
error the game threw. **Always open the picture and look at it**: that is what this tool is for.

It is close to a browser, not the same. It can't show: CSS animations/transitions (the resting style is drawn),
`conic-gradient`, `clip-path`, CSS `filter`, `mask`, `:has()`, and inline `<svg>` that is styled by CSS classes, uses
strokes set in CSS or points at gradients in another `<svg>`. Canvas drawing, `<img src="x.svg">`, CSS backgrounds,
gradients, shadows, flex and grid all show.

`--play file.mjs` drives the game: `export default async a => { await a.tap(600,400); await a.shot('tapped') }`

| call | does |
|---|---|
| `a.tap(x, y)` / `a.tap('#sel')` | a finger tap on a page point or an element |
| `a.drag([[x,y],[x,y],...], {frames, id, hold})` | a finger drag; `hold:true` leaves it down until `a.up(id)` |
| `a.step(n)` | let n frames pass |
| `a.shot('name')` | write `<out>/<game>-name.jpg` |
| `a.perf(n)` | milliseconds per frame of game code and drawing, for comparing games |
| `a.rect('#sel')`, `a.doc`, `a.win`, `a.debug` | page boxes, the document, the window, the game's `_debug` |

Setup (once per machine; nothing here ships with the app):

```
mkdir -p /tmp/rig && cd /tmp/rig && npm init -y && npm i jsdom@25.0.1 @napi-rs/canvas @resvg/resvg-js
python3 -m pip install weasyprint pypdfium2 fonttools resvg_py brotli
```
