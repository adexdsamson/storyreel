# Building in Remotion (phase 4)

## Contents
1. Setup
2. How the starter works
3. Rebuilding product UI
4. Stills first, then the render
5. Performance and gotchas
6. Remotion's own skills

---

## 1. Setup

```bash
cp -r <skill-dir>/assets/remotion-starter video/<slug>/remotion
cd video/<slug>/remotion
npm install
```

Then:
- Put the brand fonts (woff2) in `public/fonts/` and name them in `src/fonts.ts`. The starter loads them with `delayRender` so no frame renders in a fallback font.
- Put the logo in `public/` and set `brand.logo` in `storyboard.json`.
- Copy music and SFX into `public/music/` and `public/sfx/` (see audio.md). Remotion only serves files from `public/`, through `staticFile()`.

Open Remotion Studio to look around: `npx remotion studio` (it reloads as you edit). Don't leave it running in the foreground; start it in the background or use stills.

## 2. How the starter works

```
remotion/
  package.json             remotion, @remotion/cli, react 19 (versions pinned together)
  remotion.config.ts       jpeg frames, concurrency
  src/
    index.ts               registerRoot
    Root.tsx               one <Composition> per entry in storyboard.formats ("Main-16x9", "Main-9x16", …)
    Video.tsx              background, scenes in a <Series>, music, voice, SFX, captions, disclaimer
    storyboard.ts          imports ../storyboard.json, types, seconds→frames helpers
    fonts.ts               local font loading
    lib/ease.ts            easing curves and the enter/exit helpers
    lib/layout.ts          scale factors so one layout works in 16:9, 1:1, 4:5 and 9:16
    components/            Headline, DeviceFrame, Cursor, Callout, Disclaimer, Captions, Background, FilmLook
    scenes/                TitleScene, UIScene, StatScene, QuoteScene, LogoScene, registry.ts (custom scenes)
    ui/                    your rebuilt product screens + registry.ts
  scripts/voice.mjs        narration (see narration.md)
```

`storyboard.json` lives one folder up (`video/<slug>/storyboard.json`) and is imported at build time, so editing it and re-rendering is the whole loop. Scene `duration`s in seconds become frames at `fps`. Scenes play back to back with no overlap; each handles its own entry and exit (see style.md for why).

Commands (from `remotion/`):

```bash
npx remotion compositions                                   # list: Main-16x9, Main-9x16 …
npx remotion still Main-16x9 ../stills/hook.png --frame=45  # one frame
node scripts/stills.mjs                                     # one still per scene at its key moment → ../stills/<id>.png
npx remotion render Main-16x9 ../out/<slug>-16x9.mp4 --codec=h264 --crf=18
```

`scripts/stills.mjs` takes each scene's still at 60% through by default, or at `props.keyAt` seconds if set. Set `keyAt` to the moment that matters (the callout fully visible, the number finished counting).

## 3. Rebuilding product UI

Rebuilt UI is usually better than screen recordings: it's sharp at any zoom, it has no private data, and you can animate any part of it. The catch: it has to be faithful. Invented labels and fake features are the first thing a client notices.

1. **Source of truth.** Read the real component code (routes, `.tsx` files) or capture the live page (screenshot it at 2× in the browser pane, read its DOM for exact labels, sizes and colours). Note the source of every label in the storyboard's Facts check.
2. **Rebuild only what's on camera.** A screen is a React component in `src/ui/` that takes a `t` (seconds into the scene) prop for anything that animates (rows ticking in, numbers counting, a status flipping). Register it in `src/ui/registry.ts`, then reference it from the storyboard with `"type": "ui", "props": {"screen": "ContractList"}`.
3. **Use the product's own UI font and colours** inside the screen, and the film's headline font outside it.
4. **Simplify, don't invent.** Remove clutter (sidebars, extra columns) to make the point readable. Never add something the product doesn't have.
5. **Demo data** follows data-and-claims.md: realistic, consistent, no real people.

`src/ui/ExampleDashboard.tsx` shows the pattern: a static layout plus a few `t`-driven animations.

**Getting coordinates right.** Cursor, callout and camera positions are in the screen's own pixels. Don't guess them: set `"debugGrid": true` in the scene's props, render that scene's still (`node scripts/stills.mjs <scene-id>`), and read positions off the 100 px grid. Then remove the flag. In testing, guessed coordinates put the click on the wrong row.

**Per-format tweaks.** A wide screen in a 9:16 frame comes out small. Add `"portrait": {…}` (or `"square": {…}`) to a `ui` scene's props to override anything for that shape, typically a tighter `camera` (zoom ~1.5–2.0) so the key UI fills the frame. The camera is clamped, so a zoomed screen never pans past its own edge.

Screen recordings (`<Video>` from `@remotion/media`, or `OffthreadVideo` on older versions) are fine when the user wants authenticity and the footage is clean. Record at 2× the output size so camera pushes stay sharp.

## 4. Stills first, then the render

1. `node scripts/stills.mjs`. Look at every still yourself: text cut off, overlaps, wrong font, empty frames, legibility.
2. Regenerate the visual board with real frames: `python <skill-dir>/scripts/storyboard_html.py ../storyboard.json --stills ../stills` and show the user the 3–4 key scenes.
3. Full render of the master format. For films over ~30 s, run it in the background and carry on (other formats, cut specs, share copy).
4. Render other formats (`Main-9x16`…) only after the master passes QA, since most fixes apply to all of them.

## 5. Performance and gotchas

- All animation comes from `useCurrentFrame()` with `interpolate`/`spring`. **Never CSS transitions or animations**: they don't render frame-accurately.
- **The film layer** (`look.film`: grain, vignette, light leak, grade) is drawn by `src/components/FilmLook.tsx`. Grain is an SVG noise filter re-seeded every frame at half resolution; the grade is a CSS filter over the whole frame. Measured on a 1080p test: about +50% render time, and grain makes files far bigger because encoders can't compress random noise. A 3 s clip was 0.2 MB clean, 7.2 MB with grain at `--crf=18`, 0.8 MB at `--crf=23`, and at `--crf=26` the grain was smoothed away entirely. So:
  - with grain, render at `--crf=22` or `23` (grain survives, size stays sane);
  - for social feeds, keep grain ≤ 0.05 or off: platforms re-compress and smear it into blotches;
  - keep stronger grain for site heroes, events and downloads, where the file plays as delivered.
  Captions and the disclaimer sit above the film layer, so they stay crisp.
- Heavy `box-shadow`, `filter: blur()`, big gradients and backdrop filters are slow without a GPU. Use them sparingly, or bake them into images.
- `--concurrency`: run `npx remotion benchmark` once to pick it; half your CPU cores is a safe start.
- JPEG frames (the starter default) render faster than PNG; use PNG only for transparency.
- H.264, `--crf=18`, for delivery. VP8/VP9 encode slowly.
- `--scale=2` renders at double resolution (4K from a 1080p layout) when the user needs it.
- Fonts: always local files via `fonts.ts`. A Google Fonts `<link>` can miss the first frames.
- Images: `staticFile('…')` with `<Img>` (not `<img>`), so Remotion waits for them to load.
- **Windows path length.** Remotion downloads a headless Chrome into `node_modules/.remotion/…`, about 90 characters deep. If the project sits in a long path (deep temp or app-data folders), the browser's full path passes Windows' 260-character limit and every render fails with `spawn … chrome-headless-shell.exe ENOENT`. Keep the film folder short (e.g. inside the project repo, not under AppData). If it happens, move the folder; reinstalling won't help.
- Windows paths: run commands from the `remotion/` folder and use forward slashes in JSON.
- If a render hangs at "Getting compositions", a `delayRender` never resolved. Check the font names in `fonts.ts`.

## 6. Remotion's own skills

Remotion publishes official agent skills (`npx skills add remotion-dev/skills`), including `remotion-best-practices`. If it's installed, use it for API questions (transitions, captions, media, rendering flags). This skill owns the creative workflow; that one owns API correctness. If it isn't installed, the docs at remotion.dev/docs are the reference. Don't guess API names.
