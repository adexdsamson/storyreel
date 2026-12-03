# Visual style

What makes a product film feel premium is mostly restraint and timing, not effects. The most common complaint about AI-made product videos is too many moving elements and transitions that are clever instead of clean. The rules below come from client-approved films, and from what creators report working.

## Contents
1. Restraint
2. Type
3. Colour
4. Motion and easing
5. Transitions
6. Camera
7. Cursor
8. Callouts
9. Layout and safe zones

---

## 0. Start from a named look
Pick the film's look from [looks.md](looks.md) before any of the rules below. They describe craft that holds in every look; the look supplies the specific palette, type, motion speed, transitions and texture.

## 1. Restraint
- **One object carries the film.** In one film's second version, one project card morphed between views instead of a new white box every few seconds. Continuity reads as craft.
- **One accent colour**, only for the payoff word, the key number and the logo.
- **One headline per screen**, naming what's shown.
- **One motion at a time** draws the eye. If three things move, nothing reads.
- **Uneven time on purpose:** the moment that sells gets the longest scene.

## 2. Type
- Headlines: a strong sans (Inter 800 worked well), 2–8 words, sentence case, tracking −0.025 to −0.03 em, `font-variant-numeric: tabular-nums` for numbers. About 64–72 px in a 1920×1080 frame; the starter's `layout.ts` scales by frame size.
- Key words in the accent colour (`highlight` in the storyboard).
- Product UI uses the product's own font, inside the frame.
- A softer serif (e.g. Newsreader) suits warm or editorial tones. Assign faces by role: display for headlines, sans for UI, mono for numbers or code.
- **Minimum size:** readable at 720p, which is roughly 18 px at 1080p for anything that matters, and larger in vertical.

## 3. Colour
- Take colours from the product (theme config, CSS variables, logo). Brighten the accent slightly on dark backgrounds (e.g. a gold `#C19640` → `#D9AE55`).
- Dark keynote looks: a near-black navy gradient (`#05080F` → `#0B1626`) beats pure black, because it keeps depth.
- Light, airy looks: off-white backgrounds, soft shadows, and the product's own palette.
- Status chips keep the app's own green, yellow and red. Don't recolour real UI.

## 4. Motion and easing
Three curves cover almost everything (in `lib/ease.ts`):
- `easeOut` = `1 − (1 − x)³`, for entries.
- `easeInOut` (cubic), for camera moves and wipes.
- `sineInOut` = `0.5 − 0.5·cos(πx)`, for cross-dissolves inside a scene.

Or `spring({damping: 200})` for UI entrances that should settle without bounce. Lower damping (~15) only for a playful cursor or a pop.

Timing patterns:
- **Entries** rise 24–26 px and fade over about 0.5 s. Let opacity finish fast and position take about 3× longer, so elements *arrive*.
- **Exits** fade over about 0.25 s. Exits should be quicker than entries.
- **Stagger** words or rows by about 0.06–0.1 s. Compress long staggers (`delay = base · i^0.8`) so the last item doesn't arrive late.
- **Children follow parents** by 2–4 frames (a card lands, then its contents).
- **Numbers count up** with `easeOut`. **Statuses tick in** with a tiny scale (0.96 → 1) and an SFX.
- **Pre-roll:** never open a scene on an empty frame. Something is already moving in the first frames.
- **A slow camera drift** (scale 1.00 → 1.03 over the scene) under every scene stitches cuts into one film.

## 5. Transitions
- **Default: dip through the background.** The outgoing scene fades out (0.25 s), the next fades in (0.3 s). No double exposure, so busy layouts never flash. This is what the starter does.
- **Circle wipe** (`clip-path: circle()`, ~0.6 s) for a turn or a reveal, once per film.
- **Push / slide** when the story moves forward through a sequence.
- **Opaque card deck**: incoming cards cover outgoing ones; dim the outgoing with `brightness()`, not opacity. Opacity cross-fades of busy cards caused the single-frame pops found in QA of a real client film.
- Pick one or two transition styles per film and stick to them.

## 6. Camera
Keyframes `[time, zoom, x, y]` (in the `ui` scene's `camera` prop), eased in-out:
- **Push in on the exact value as it matters** (zoom 1.0 → 1.3, centred on the element).
- **Pull back to the whole frame before the next push.** The viewer needs to re-orient.
- Hold at least 1 s at each zoom level so the viewer can read.
- Show dashboards whole at least once; zoom into them, don't chop them into floating cards.

## 7. Cursor
Keyframes `[time, x, y, click?]` in the `ui` scene's `cursor` prop (coordinates in the screen's own pixels).
- Smooth eased paths between targets, at least 0.6 s per move.
- A click shows a soft ring in the accent colour and gets a click SFX.
- Every click must *cause* something visible within about 0.2 s. That cause-and-effect is what makes the product feel real.
- Hide the cursor when nothing is being clicked.

## 8. Callouts
- One at a time, visible only while the thing it points at matters, for at least 1.6 s.
- An ellipse or rounded box drawn around the control (stroke-dashoffset draw-on, ~0.4 s), and a short label in the accent colour.
- Labels only restate real data ("Up 15% from original", "10% holdback"), never claims.

## 9. Layout and safe zones
- Statements stay inside 3.5% margins of the frame.
- UI text never touches the frame edge.
- **Vertical (9:16):** keep statements between about y 250 and y 1540, and clear of the lower-right 140 px where platforms put buttons. Captions sit around y 1250–1450.
- **Square (1:1) and 4:5:** text in the central 80%.
- Text never overlaps text. A headline over UI covers at most ~30% of the UI's text.
