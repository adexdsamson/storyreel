# QA (phase 5)

After many renders you stop being able to see the film. These checks catch what eyes miss, and the numbers make "is that too fast?" a question with an answer. Write what you checked, and what you didn't, in `qa/report.md`.

## 1. Timing and reading time: `check_storyboard.py`

```bash
python <skill-dir>/scripts/check_storyboard.py video/<slug>/storyboard.json [--json qa/timing.json]
```

| Rule | Threshold | Why |
|---|---|---|
| Reading time | Text fully visible ≥ `max(1.6, chars/12 + 0.5)` s. Visible time = scene duration − 0.55 s entry − 0.35 s exit | People read about 12 characters a second on video, plus time to notice it |
| Headline length | ≤ 8 words per statement | Longer lines get skimmed or skipped |
| Voice pace | ≤ 3.5 words/s over the speaking window (duration − 0.45 lead − 0.15 tail); warns above 3.0 | Faster sounds rushed, and captions can't keep up |
| Hook | Something on screen or spoken in the first scene, which ends by 3.5 s | Feeds decide in about 3 s |
| End card | Last scene ≥ 2 s | Time to read the name and URL |
| Total | Within ±10% of `targetDuration` | Platform limits and the agreed brief |
| App Store | ≤ 30 s when the template is `app-store-preview` | Apple's hard limit |
| Regions | Text scenes have a `region` when there are cut formats | So `cutdown.py` keeps the text in frame |

It exits non-zero on errors, so you can loop: fix, re-run.

**Fixing a reading-time failure:** shorten the text first, then lengthen the scene. Or add a **hold** (freeze on the fully visible frame): raise the scene's `duration` by N seconds and set `props.hold: [at, N]`, where `at` is the moment (seconds into the scene) the text is fully in. The starter freezes the scene's animation clock at `at` for N seconds, so the motion keeps its speed and only the reading time grows.

## 2. Look at the frames

Render stills (`node scripts/stills.mjs`) and look at each one, plus a frame at the midpoint of every transition:
- text cut off, overlapping text, text touching the frame edge;
- safe zones (style.md section 9), especially in 9:16;
- the wrong font (a fallback font means `fonts.ts` failed);
- tiny text in dense UI that might contain a real name (zoom in);
- empty or near-empty frames;
- the disclaimer present and legible.

## 3. Single-frame pops: `qa_pops.py`

```bash
python <skill-dir>/scripts/qa_pops.py out/<film>.mp4 2.5,6.0,10.5   # scene-change times in seconds
```

Flags a frame whose change from the previous frame is more than 3× the median of its 8 neighbours and more than 6 grey levels, unless it's within −2 frames to +0.45 s of a listed scene change. These are flashes the eye catches as a glitch. The usual cause is an opacity cross-fade between two busy layouts, or an element rendering for one frame before its entry starts. Fix by using a dip or an opaque deck (style.md section 5), or by clamping the element's opacity to 0 before its entry. Get the scene-change times from `check_storyboard.py` output (it prints scene start times).

## 4. Audio
- Loudness about −16 LUFS integrated, true peak below −1.5 dB: `finalize_audio.py` sets and reports both (audio.md).
- Narrated: voice clearly above the music; the voice master has the voice; the music-only master doesn't.
- SFX land on their events. Spot-check 2–3 by listening at those timestamps, or by looking at the waveform.
- If you couldn't actually listen, say so in the report: "Levels measured; nobody has listened with sound yet."

## 5. Claims and data
Run the checklist in data-and-claims.md.

## 6. A fresh look
Optionally run `/watch` on the render with a critical question (integrations.md). Or spawn a subagent with no context to watch the stills in order and answer: "What does this product do? What's the one message? Where did you get lost?" If its answer doesn't match the brief's message, the film isn't clear yet.

## 7. Cuts and crops: `cutdown.py`

```bash
python <skill-dir>/scripts/cutdown.py qa/cut-15s.json
```

Spec:
```json
{
  "master": "out/acme-launch-16x9.mp4",
  "out_dir": "out/cuts",
  "name": "acme-launch-15s",
  "sizes": { "16x9": [1920, 1080], "1x1": [1080, 1080], "4x5": [1080, 1350], "9x16": [1080, 1920] },
  "segments": [
    { "from": 0.0, "to": 3.0,  "region": [260, 380, 1660, 700] },
    { "from": 9.5, "to": 15.0, "region": [160, 140, 1760, 960] },
    { "from": 26.0, "to": 30.0, "region": null }
  ],
  "disclaimer": { "text": "Screens simulated.", "box": [1700, 1030, 200, 30], "pos": "right", "color": "white@0.34" },
  "font": "C:/Windows/Fonts/segoeui.ttf"
}
```

- Each segment's `region` is the part of the master frame that holds its text or key UI (take it from the scene's `region` in the storyboard). For each size the script uses the largest scale that keeps the region in frame (never upscaling, so type stays sharp), crops around it, and fills any gap with a blurred, darkened copy of the frame.
- Segments join with 0.3 s crossfades; the audio fades over the last 0.8 s.
- With `disclaimer`, the master's copy is removed and redrawn at 16 px in every output, so a crop never leaves half a sentence. `font` is optional; the default suits Windows, so on macOS/Linux point it at a local .ttf.
- 15 s cut: hook → reveal → the moment → lockup. 30 s: about 6 segments.
- A cut is a new film: run `qa_pops.py` and look at its frames too.

If the vertical cut is important, prefer a native 9:16 render from the starter (`Main-9x16`) over a crop. Crops are for secondary formats.
