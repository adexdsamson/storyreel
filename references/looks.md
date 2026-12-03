# Named looks

"Make it cinematic" or "avoid a generic AI look" doesn't work: without a named target, the model falls back on its defaults, and asking it to avoid one default just swaps in another. So every film in Storyreel picks a **named look** with exact values, and lists the looks or clichés to **avoid by name**.

A look sets the film's palette, type, motion, transitions, texture and sound. The product's own brand still wins: keep the brand's accent and fonts, and take everything else from the look. Record the choice in `storyboard.json` as `"look": {"name": "keynote-dark", …}` and in `STUDIO.md` once the brand settles on one.

Fonts named here are free (SIL Open Font License) unless the brand has its own. Download the woff2 files into `remotion/public/fonts/` and list them in `brand.fontFiles`.

## Contents
- Picking a look
- The 12 looks
- Defaults to avoid (name them in the brief)
- Turning a reference into a look

---

## Picking a look

| Look | Feels | Best for | Templates |
|---|---|---|---|
| keynote-dark | Confident, premium, calm | Launches, enterprise, B2B | Keynote reveal, launch teaser, feature spotlight |
| light-airy | Friendly, clear, modern | Consumer and SMB SaaS, AI assistants | Feature spotlight, demo walkthrough, explainer |
| editorial-serif | Thoughtful, human, trustworthy | Collaboration, finance, legal, story films | Problem → solution story, explainer |
| warm-documentary | Real, emotional, filmed | Story films, founder or customer stories | Problem → solution story |
| swiss-grid | Precise, rational, design-literate | Data, analytics, dev tools, design tools | What's new, kinetic type, feature spotlight |
| blueprint | Technical, engineered | Infra, procurement, construction, hardware-adjacent SaaS | Explainer, demo walkthrough |
| terminal-dev | Hacker, fast, honest | CLIs, APIs, developer tools | Launch teaser, what's new, demo |
| bold-kinetic | Loud, energetic, social-first | Consumer launches, feeds, events | Launch teaser, kinetic type, before/after |
| neo-brutalist | Playful, direct, indie | Indie makers, startups, playful brands | Launch teaser, what's new |
| risograph-print | Crafted, tactile, warm | Creative tools, community, education | Kinetic type, story films |
| monochrome-luxe | Restrained, high-end | Premium tiers, fintech, luxury-adjacent | Keynote reveal, launch teaser |
| glass-gradient | Soft, futuristic, very familiar | Only when the brand already looks like this | Feature spotlight |

Offer 2–3 looks in round D of the interview, previewed as frame mocks, with your recommendation first. Taste is the user's call; give a "My lean".

---

## The 12 looks

Values are starting points at 1920×1080. "Film" means the `look.film` settings for the starter's `<FilmLook>` overlay. Grain is visible on dark and light backgrounds alike, but it inflates file size and gets smeared by social platforms, so render grain films at `--crf=22–23` and keep grain ≤ 0.05 for feeds (see remotion.md).

### keynote-dark
- **Palette:** bg `#05080F` → `#0B1626` gradient; text `#FFFFFF`; muted `#9AA7B8`; one warm accent (gold `#D9AE55` or the brand's).
- **Type:** Inter 800, 64–84 px, tracking −0.027 em, sentence case, 2–5 words.
- **Motion:** entry 0.5 s, rise 24 px, ease-out cubic; slow camera glides (eased in-out, 1.2–2 s); product UI on angled panels (`tilt`) with soft shadow.
- **Transitions:** dip through black; one circle wipe for the reveal.
- **Film:** grain 0.04, vignette 0.35, no leak, grade neutral.
- **Sound:** steady, calm bed; soft impacts on the reveal and logo; 2–4 SFX total.

### light-airy
- **Palette:** bg `#F7F8FA` → `#FFFFFF`; text `#111827`; muted `#6B7280`; brand accent; soft shadows `0 30px 80px rgba(17,24,39,0.12)`.
- **Type:** Manrope or the brand's sans, 700, 56–72 px, sentence case.
- **Motion:** entry 0.45 s, rise 18 px; springs with high damping (200); UI cards float in with small scale (0.98 → 1).
- **Transitions:** soft push/slide or crossfade within one scene; dip through white between scenes.
- **Film:** off (grain 0, vignette 0.1).
- **Sound:** light, upbeat bed; gentle clicks and drops on UI events.

### editorial-serif
- **Palette:** bg deep ink `#0F1A2B` or paper `#F4EFE6`; text paper or ink; one muted accent (terracotta `#C46A4A` or sage `#7C9A82`).
- **Type:** Newsreader or Fraunces 500–600 for headlines (52–72 px), Inter for UI and labels; occasional italic for the key word.
- **Motion:** slower: entry 0.7 s, rise 16 px, sine in-out; word-by-word reveals; long holds.
- **Transitions:** dissolves through the background; page-turn feel (slide 40 px + fade).
- **Film:** grain 0.05, vignette 0.25, warmth 0.03.
- **Sound:** piano or soft strings; very few SFX.

### warm-documentary
- **Palette:** warm darks `#16110D` → `#241A12`; text warm white `#F5EDE3`; accent amber `#E8A54B`.
- **Type:** Fraunces 600 or the brand's serif, 56–68 px; captions in a plain sans.
- **Motion:** slow push-ins (scale 1.00 → 1.06 over the scene); handheld-like micro drift (±3 px, low frequency); long holds on the human moment.
- **Transitions:** dissolves, dip through black for act breaks.
- **Film:** grain 0.08, vignette 0.45, leak 0.25, warmth 0.06, contrast 1.06.
- **Sound:** emotional score that builds; narration carries the film.

### swiss-grid
- **Palette:** white `#FFFFFF` or black `#0A0A0A`; text black/white; one signal colour (red `#E63312`).
- **Type:** Inter or Helvetica-style grotesk 700, flush left, big size contrast (120 px numbers vs 28 px labels); strict 12-column grid.
- **Motion:** precise and fast: entry 0.3 s, no rise, wipes along the grid; numbers count; lines draw.
- **Transitions:** hard cuts on the beat, grid wipes.
- **Film:** off.
- **Sound:** minimal electronic, clicks on the grid.

### blueprint
- **Palette:** bg `#0B2545` → `#13315C`; lines `#8DA9C4`; text `#EEF4ED`; accent cyan `#5BC0EB`.
- **Type:** IBM Plex Sans 600 headlines, IBM Plex Mono for labels and numbers.
- **Motion:** lines draw on (stroke-dashoffset 0.6–1 s), dimension callouts, components assemble from outlines into filled UI.
- **Transitions:** wipe along a drawn line; zoom through a detail.
- **Film:** grain 0.03, vignette 0.3.
- **Sound:** mechanical ticks, soft whoosh on assembly.

### terminal-dev
- **Palette:** bg `#0B0E11`; text `#E6EDF3`; accent green `#3FB950` or amber `#F0B429`; dim `#7D8590`.
- **Type:** JetBrains Mono 500–700; headlines 48–64 px in mono; a blinking cursor.
- **Motion:** typed text (35–60 ms per character, randomized), instant output blocks, line-by-line logs.
- **Transitions:** hard cuts, "clear screen" wipes.
- **Film:** grain 0.03, slight scanline optional, vignette 0.3.
- **Sound:** keypress SFX thinned out; a low synth bed.

### bold-kinetic
- **Palette:** high contrast: black `#000` / white `#FFF` / one loud brand colour, swapped per beat.
- **Type:** Inter 900 or Space Grotesk 700, 140–260 px, tight leading 0.9, ALL CAPS allowed for 1–2 words.
- **Motion:** fast: 0.2–0.35 s entries, scale punches (1.15 → 1), words on beats (0.5–1.2 s each).
- **Transitions:** hard cuts on the beat; colour-flash frames (2 frames max, never pure white flashes).
- **Film:** off, or grain 0.03.
- **Sound:** punchy track at 110–130 BPM; impacts on the strongest beats.

### neo-brutalist
- **Palette:** flat cream `#FFF6E5` or bright `#FFE45C`; black `#111` borders 4–6 px; offset hard shadows `8px 8px 0 #111`; 2–3 saturated colours.
- **Type:** Space Grotesk 700 or Archivo Black, 64–96 px.
- **Motion:** snappy springs (damping 12–15), slight overshoot, things drop and stack.
- **Transitions:** cards slam in over the previous scene; slides.
- **Film:** off.
- **Sound:** playful plucks, wood knocks.

### risograph-print
- **Palette:** paper `#F2EBDD`; 2–3 "inks" (fluoro pink `#FF48B0`, blue `#0078BF`, yellow `#FFE800`) at 85–90% opacity with multiply blending; slight misregistration (2–4 px offset between inks).
- **Type:** a grotesk or slab 700, 64–90 px; halftone fills for big shapes.
- **Motion:** stepped (12 fps feel via `Math.floor(t*12)/12` on secondary motion), paper-cut slides.
- **Transitions:** paper wipes, ink-layer slides.
- **Film:** grain 0.12, no vignette, paper texture.
- **Sound:** lo-fi, tactile foley.

### monochrome-luxe
- **Palette:** black `#0A0A0A` and warm white `#F5F2EC`; no accent, or a single metallic `#C8B68A`.
- **Type:** a thin, high-contrast serif (Fraunces 300 or Cormorant 400), 72–110 px, wide tracking +0.02 em, generous space.
- **Motion:** very slow: entry 0.9 s, rise 10 px, long holds; slow scale 1.00 → 1.04.
- **Transitions:** long dissolves; fade through black.
- **Film:** grain 0.04, vignette 0.4.
- **Sound:** sparse piano or a single sustained tone; almost no SFX.

### glass-gradient
- **Palette:** soft mesh gradients (brand hue ± 30°), frosted panels `rgba(255,255,255,0.12)` with `backdrop-filter: blur(24px)`.
- **Type:** Inter 700, 64 px.
- **Motion:** floaty, slow parallax.
- **Note:** this is the look most AI-made videos already default to, and `backdrop-filter` is slow to render. Use it only when the brand already looks like this, and then keep everything else restrained.

---

## Defaults to avoid (name them in the brief)

Ask the user which of these to rule out, add any they name, and write the list into `brief.md` and `STUDIO.md`. After the first stills, check for any default that crept back in, and extend the list.

- Purple-to-blue gradient blobs or aurora backgrounds
- Glassmorphism on everything
- Floating particles, sparkles, lens flares
- Spinning 3D globes or abstract network meshes
- Generic isometric 3D illustrations
- Every element bouncing in with the same spring
- "Introducing…" title cards with a shine sweep
- Emoji as decoration
- Neon glow on text
- Stock "person smiling at laptop" imagery
- Three-line end cards (logo + tagline + URL + CTA + socials)
- Typewriter effect on every headline

---

## Turning a reference into a look

When the user gives a reference video, run `/watch` (integrations.md) and then fill in a look card for it: palette (sample 3–5 colours from frames), type (feel, weight, case, size), motion (entry speed, easing feel, camera), transitions, texture, sound. Map it to the nearest named look and note the differences ("keynote-dark, but with a serif headline and slower holds"). Borrow the grammar, never the brand.
