# Pond

An interactive koi pond landing page. One static page, WebGL2, no build step and no dependencies (Google Fonts by CDN).

## Where to edit

Open **`js/site.js`** (full path: `pond-site/js/site.js`) and change the `SITE` block at the top. It is marked "EDIT HERE".

- `name`, `linkedin`, `github`: your name and the links in the top nav on both pages.
- `worksLine`: the sentence under "Things I've done" on `works.html`.
- `works`: one `{ … }` block per work, shown in order, with `title`, `desc`, `role` (role and tools), `year`, `image` (a path in `assets/works/`, or `''` for the tinted placeholder) and `link` (or `''`).
- To add a work, copy one whole block from `{` to `},`, paste it after the last one and change the text. To remove one, delete its block.

Save and reload the page; there is no build step. The pond-only text (the lead-in, the line under your name, your handle) is in `CONFIG` at the top of `js/pond.js`.

## Run it

- Open `index.html` in Chrome, Safari or Firefox. From disk it reads the art from `js/assets-inline.js`.
- Or serve the folder: `npx serve .` (or `python3 -m http.server`), then open the address it prints.
- Deploy: `npx vercel` from this folder. It's a plain static site; no settings are needed.

## What it does

- A top nav on both pages: your name (home), LinkedIn and GitHub (new tab) and Works (`works.html`, "Things I've done": one block per work over a still, blurred pond). The nav sits above the pond and the preloader. On phones the name hides and the three links stay centred. Night mode carries between pages.

- Move the cursor: a ripple trail follows it and refracts the pond floor; koi near the cursor scatter.
- Click or tap: a pinch of crumbs flies out in an arc with a pixel splash; the ducks paddle over and peck them up, about half the koi come up for them too, and the ducks then sit beside where you clicked for a few seconds.
- Ducks wander, bob, leave a wake and swing round in a three-quarter turn rather than flipping. They swim under your name, never through it.
- Caustics, glints, a soft cursor light, sun rays from the top-left corner and the odd raindrop keep the water alive.
- The moon button switches to a night pond: moonlit water, a broken moon reflection, glitter, glowing koi and a warm glow behind your name.
- The `text` switch at the bottom fades the name and the line out so the pond is all that's left.
- Press `E` (or open `index.html#edit`) for the tuning panel: ducks, koi, water, petals, light, fonts. SAVE keeps your settings in the browser; COPY SETTINGS gives you JSON to paste into `DEFAULTS` in `js/pond.js`.

## Make it yours (placeholders)

1. `js/site.js`, the `SITE` block at the top (shared by both pages): your name, your LinkedIn and GitHub URLs for the top nav, the line under "Things I've done" and the `works` blocks (title, desc, role, year, image, link). See "Where to edit" above.
2. `js/pond.js`, the `CONFIG` block at the top: the handwritten lead-in, the line under your name, your handle and its link.
3. `index.html` and `works.html`: the `<title>` and description.
4. Art in `assets/` (all placeholders made for this site):
   - `pond.jpg`: a top-down pond, 16:9, open water in the middle.
   - `mask.png`: white where the water is, black on stones and plants (any size, same framing as the pond).
   - `duck.png`: one duck facing right on a transparent background.
   - `koi0.png` … `koi5.png`: koi seen from directly above, head up, transparent.
5. After swapping art, run `node tools/build-inline.js` so opening from disk shows the new files too.

`preview.png` is a still mock-up of the page for sharing; it isn't used by the site. It was made before the top nav, so it doesn't show it; the live page does.
