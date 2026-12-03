# Storyreel

A Claude Code skill that makes product marketing videos **with** you, in Remotion: launch teasers, feature spotlights, narrated explainers, demo walkthroughs and more.

It works like a small production studio. Before writing any code, it interviews you, proposes concepts, and gets a storyboard approved. Then it builds, checks and renders the film, with social cuts, captions and share copy.

```
/storyreel 30-second launch video for our new AI contract review, LinkedIn first
```

## Why it exists

The first version of a real client film was a 122-second feature tour ("Bids sit side by side."). It felt flat. The rewrite was a 99-second story ("The cheapest bid didn't win… and you can show why."). It worked, and the client approved it. The code barely changed. What changed was the thinking: one project, one viewer, one idea per scene, and a moment that sells.

Storyreel puts that thinking first and keeps the hard-won QA rules (reading time, voice pace, safe zones, single-frame flashes, loudness) in scripts, so you don't have to remember them.

## How it works

| Phase | What happens |
|---|---|
| 0. Intake | Reads your repo for brand colours, fonts, logo and real features. Studies reference videos with `/watch`. |
| 1. Grill | Asks 1–3 independent questions per round. Each recommendation says what it's weakest at. Taste questions (voice, music, wording) are yours to answer. |
| 2. Concept | Gives 2–3 directions, each with one message, a hook, a beat outline and a "moment that sells". |
| 3. Storyboard | `storyboard.json` plus a visual board page. **Nothing is built until you approve it.** |
| 4. Build | A Remotion starter driven directly by the approved storyboard, with stills checked first. |
| 5. QA | Timing and reading-time checks, single-frame pop detection, a frame review and a claims checklist. |
| 6. Deliver | Masters normalized to −16 LUFS, 15 s and 30 s cuts, 1:1 / 4:5 / 9:16 crops, `.srt` captions and share copy. |

### Templates

Launch teaser · Feature spotlight · Problem → solution story · Narrated explainer · Demo walkthrough · What's new · Keynote reveal · Social proof · Kinetic type · App Store preview · Before / after. Each has a beat sheet with seconds per beat. You can also build a fully custom arc from the same beats.

### Named looks, not vague adjectives

"Make it cinematic" makes the model fall back on its defaults, and "avoid the AI look" just swaps one default for another. Storyreel picks from **12 named looks** instead: keynote-dark, light-airy, editorial-serif, warm-documentary, swiss-grid, blueprint, terminal-dev, bold-kinetic, neo-brutalist, risograph-print, monochrome-luxe and glass-gradient. Each has exact palette, type, motion, transitions, texture and sound. You also name what to **avoid** (purple gradient blobs, glassmorphism, sparkles…), and the skill checks the stills against that list. An optional **film layer** (animated grain, vignette, light leak, colour grade) makes renders feel shot rather than generated.

### Studio rules that carry across films

The first film for a brand writes `video/STUDIO.md`: colours, fonts, house look, avoid list, motion limits, words, data rules, voice, and lessons learned. Every later film reads it first, so it skips everything already settled and starts with the same taste.

### Feedback turned into exact changes

Rough notes like "the middle drags" become numbered, measurable edits ("scene 4: 6.5 → 5.0 s; push starts at 1.8 s"). You confirm them before anything changes, and every storyboard version records which feedback it came from.

### Narrated or not

- **Non-narrated:** music plus on-screen type, built to work muted in feeds.
- **Narrated:** a Kokoro voice runs locally through [`kokoro-js`](https://www.npmjs.com/package/kokoro-js) (Node, CPU; no Python or API key needed). **The voice sets the timing**: each scene stretches to fit its line, so swapping voices never breaks the edit. Phrase-level captions and an `.srt` come out of the same step. You can also drop in your own recordings.

## Install

```bash
git clone https://github.com/adexdsamson/storyreel ~/.claude/skills/storyreel
```

On Windows (PowerShell):

```powershell
git clone https://github.com/adexdsamson/storyreel "$HOME\.claude\skills\storyreel"
```

**Requirements:** Node 18+, ffmpeg, and Python 3.10+ for the check and QA scripts (standard library only). Remotion and the Remotion starter's packages install per film. kokoro-js is only needed for narration.

**Works well with:**
- [`/watch`](https://github.com/bradautomates/claude-video) for studying reference videos (any video skill that returns frames and a transcript will do).
- `/brag` for its CC BY music library, CC0 sound effects and beat-cue analyzer. It is also the fallback renderer (HyperFrames) when Remotion's licence doesn't fit.
- Remotion's official [agent skills](https://www.remotion.dev/docs/ai/skills) (`remotion-best-practices`) for API questions.

## What's inside

```
SKILL.md                     the workflow
references/                  interview, templates, looks, storyboard, narration, remotion,
                             style, audio, qa, data-and-claims, integrations
scripts/
  check_storyboard.py        reading time, headline length, voice pace, hook, end card
  storyboard_html.py         visual storyboard page (frame mocks, or real stills)
  qa_pops.py                 single-frame flash detector
  cutdown.py                 15/30 s cuts and crops that keep text in frame
  finalize_audio.py          two-pass loudness normalization (−16 LUFS, true peak ≤ −1.5 dB)
assets/
  remotion-starter/          storyboard-driven Remotion project: title, ui, stat, quote and logo
                             scenes; device frames, camera, cursor, callouts, captions;
                             native 16:9 / 9:16 / 1:1 layouts; film layer; stills.mjs, voice.mjs
  example-storyboard.json    a 20-second feature spotlight to start from
  STUDIO.template.md         brand-wide rules file, filled in after the first film
```

## Licences and credits

- Storyreel is MIT licensed (see `LICENSE`).
- **Remotion** is free for individuals and companies of up to 3 people. Larger companies need a [company licence](https://www.remotion.dev/license). The skill raises this once, at the start.
- The timing and QA rules (reading time `chars/12 + 0.5 s`, pop detection, region-aware cutdowns) were developed on client films, after the rules in [ernklyc/marketing-video](https://github.com/ernklyc/marketing-video) (MIT).
- The interview style borrows from [jasonku09/grill-with-ui](https://github.com/jasonku09/grill-with-ui).
- Named looks, studio rules and the feedback translator were inspired by whizz's "Claude Motion Stack" guide on X.
- **Kokoro-82M** voice weights are Apache-2.0. Credit the voice, and add "Voice is AI-generated." where it applies.
- No music or sound effects ship in this repo. Bring your own (with its licence) or use `/brag`'s library.
