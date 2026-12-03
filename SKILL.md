---
name: storyreel
description: Plan and build polished product marketing videos with Remotion, together with the user. It interviews them, writes a concept, gets a storyboard approved, then builds, checks and renders. It offers ready-made templates (launch teaser, feature spotlight, narrated explainer, problem-to-solution story, demo walkthrough, what's new, keynote reveal, app store preview, social cutdowns) and fully custom films, narrated (voiceover and captions) or non-narrated (music and on-screen type). Use this whenever someone wants a promo, launch, demo, explainer, feature, social or ad video for an app, SaaS, website or product, wants a storyboard or video script for one, says "make a video like this one" with a reference link, or mentions Remotion for marketing. Prefer it over /brag when the user wants to shape the film with you, wants a storyboard, a voiceover, a specific template or several cuts. Works with /watch (study reference videos) and /brag (audio library, HyperFrames fallback).
---

# Storyreel

This skill makes a product video *with* the user, not *at* them. The film is only as good as the thinking behind it, so most of the work happens before any code is written: understanding the product, choosing one message, and agreeing a storyboard. Rendering comes last, after a gate the user signs off.

It comes from real work. A first film for a procurement SaaS was a 122-second feature tour ("Bids sit side by side."). It felt flat. Its rewrite was a 99-second story ("The cheapest bid didn't win… and you can show why."), and it worked. The difference was not the code: it was one project, one viewer ("you"), one idea per scene, and a moment that sells. Keep that lesson in front of you the whole way.

## The flow at a glance

| Phase | What happens | Ends with |
|---|---|---|
| 0. Intake | Parse the request, scan the product, check tools | A one-line "here's what I found" |
| 1. Grill | Interview the user in small rounds | `brief.md` with locked decisions |
| 2. Concept | Pick a template or design a custom arc, write the message and the beats | `concept.md`, user picks one direction |
| 3. Storyboard | Scene-by-scene board with timing, words, picture, sound, plus a visual page | **Approval gate** |
| 4. Build | Remotion project driven by `storyboard.json` (or narration timeline) | Preview stills |
| 5. QA | Timing, reading time, safe zones, pops, claims, audio levels | QA report, fixes |
| 6. Deliver | Master renders, cuts and crops, captions, share copy | Files plus a short summary |

Never skip phase 3's gate. Rendering a film the user didn't agree to wastes their time and yours, and a storyboard change costs seconds while a render change costs minutes.

Keep everything for one film in one folder, by default `video/<slug>/` in the project (or the current folder when there is no project). Rules that hold for every film of the brand live one level up in `video/STUDIO.md`:

```
video/STUDIO.md     brand-wide rules: colours, fonts, house look, motion limits, words, data, sound, lessons
video/<slug>/
  brief.md          phase 1: decisions and why
  concept.md        phase 2
  storyboard.md     phase 3: human-readable board
  storyboard.json   phase 3: machine-readable, drives the composition
  storyboard.html   phase 3: visual board (generated)
  references/       /watch breakdowns, captured screens, real-data captures
  remotion/         phase 4 project
  qa/               phase 5 reports
  out/              phase 6 renders and cuts
```

## Phase 0: Intake

Work out what you can before asking anything. Every question you answer yourself is one the user doesn't have to.

1. **Parse the request.** Note anything already decided: template, length, aspect ratio, narrated or not, tone, reference videos, deadline, where it will be posted.
2. **Read `video/STUDIO.md` if it exists.** It holds the brand's settled taste: colours, fonts, house look, styles to avoid, motion limits, words, data rules, voice, and lessons from earlier films. Treat it as already decided: don't re-ask any of it, just confirm in one line that you're using it. A second film for the same brand should need a much shorter interview than the first. If there's no `STUDIO.md`, you'll write one at the end of this film (phase 6).
3. **Scan the product.** If you're in a repo, read the README, landing page, routes and main screens, `package.json`, the tailwind/theme config, and any logo/brand files. Look for the brand colours, fonts, logo, product name spelling, tagline, and the features that actually exist. If there's a live URL, note it. Write what you find into the brief's "Found" section with file paths, so every on-screen claim can be traced to something real.
4. **Reference videos.** If the user gave links or files, study them with `/watch` now (see [references/integrations.md](references/integrations.md)), and turn each into a look card (looks.md). A reference tells you pacing and style, never content to copy.
5. **Check the toolchain** quickly: `node -v` (18+), `ffmpeg -version`, `python --version`. Only check Remotion when you reach phase 4.
6. **Licence check, once.** Remotion is free for individuals and companies of up to 3 people; bigger companies need a paid company licence. If the user's company is larger and has no licence, offer the HyperFrames path through `/brag` (see integrations) instead of silently going ahead. Ask this as part of round 1 only if it isn't obvious.

End phase 0 with one short message: what you found, what you still need to know, and that the interview is starting.

## Phase 1: Grill (the interview)

Read [references/interview.md](references/interview.md) before the first round. It has the question bank, the order, and the question format.

The short version:
- **Rounds of 1–3 questions**, only questions that don't depend on each other's answers. Use `AskUserQuestion` with 2–4 options, your recommendation first and marked "(Recommended)", and a preview where seeing it helps (a beat sheet, a frame mock, a headline in context).
- **Every recommendation names its weakest point.** "Recommended: 30 s feature spotlight. Weakest on: it can only carry one feature." Honest trade-offs build trust and lead to better choices.
- **Ask in dependency order**: goal and audience → the one message → format (template, length, aspect, narrated?) → look and sound → data and claims → deliverables. Don't ask about music before you know the tone.
- **Taste questions are the user's.** For voice, music and exact headline wording, offer options with "My lean", not a verdict.
- **Looks have names.** Never settle for "cinematic", "premium" or "modern". Offer 2–3 named looks from [references/looks.md](references/looks.md), each previewed as a frame mock, and ask which looks or clichés to **avoid by name** ("no purple gradient blobs, no glassmorphism, no sparkles"). Without a named target the model falls back on its defaults, and "avoid the AI look" just swaps one default for another.
- **Stop when the tree is walked.** Don't pad with filler questions. If the user says "you decide" or "just make it", take your recommendations, say which ones you took, and move on.
- **Record as you go** in `brief.md` (format in interview.md): each decision with its reason, plus anything deferred.

If the user arrived with a full brief ("30 s vertical feature spotlight on our invoice scanner, no voice, here's the brand kit"), the grill may be a single round confirming the two or three things still open. Scale the interview to the gap, not to a fixed script.

## Phase 2: Concept

Read [references/templates.md](references/templates.md). It has the template catalog with beat sheets, lengths and when each works.

Write `concept.md` with **two or three directions**, each with:
- the template (or "custom") and why it fits this brief;
- **the one message**: a single sentence the viewer should remember;
- the hook (first 1–3 seconds) written out;
- the beat outline with seconds per beat;
- the "moment that sells": the single frame that makes someone want the product;
- its named look (looks.md);
- what it costs (assets needed, render complexity) and its weakest point.

**Make the directions actually different.** No two may share a template, a named look, a palette or a layout idea, and each must have a different hook. Otherwise "three directions" are one idea in three colours, and the user's choice means nothing. Before showing them, check each pair: if you could swap their hooks without anyone noticing, rewrite one.

Show them side by side and let the user pick or mix. If they've already locked a template, one direction plus a variation is enough (the variation still changes the hook and the look).

What separates a good concept from a feature list:
- **One story, one thread.** Follow one user, one project or one task through the film. Not a new box every few seconds.
- **Start with the viewer's pain, not the product.** The product enters as the turn.
- **Show cause and effect.** The cursor clicks, something happens. The viewer should see the product *do* things.
- **Talk to "you"**, the person who has the problem.
- **One idea per scene**, each building on the one before.

## Phase 3: Storyboard and the approval gate

Read [references/storyboard.md](references/storyboard.md). It has the `storyboard.md` layout, the `storyboard.json` schema and the rules.

1. Write `storyboard.md` (for people) and `storyboard.json` (for the build) from the chosen concept. Every scene has: time range, on-screen words, picture (exactly what's shown, using real UI labels), motion, sound (music cue and SFX), and for narrated films the spoken line.
2. Run the timing checker before showing anything:
   ```bash
   python <skill-dir>/scripts/check_storyboard.py video/<slug>/storyboard.json
   ```
   It applies the reading-time rule (text on screen for at least `max(1.6, chars/12 + 0.5)` s), the 8-word headline limit, the 3.5 words-per-second voice limit, the hook-by-3-seconds rule, and that scene times add up. Fix what it flags. A storyboard that fails here will fail in the render.
3. Generate the visual board:
   ```bash
   python <skill-dir>/scripts/storyboard_html.py video/<slug>/storyboard.json
   ```
   It writes `storyboard.html` next to the JSON: a timeline bar, scene cards with frame mocks, words, voice, sound and notes. Open it for the user (browser pane, or publish it as an artifact if they want to share it with a team).
4. **The gate.** Ask plainly: approve, or what to change. Mark anything you assumed with "assumed" in the board so the user can see it. If feedback contradicts a decision in `brief.md`, say so and update the brief rather than quietly overriding it. Version the board (v1, v2…) with a one-line change note each time.

**Translate feedback before you touch anything.** Rough feedback ("the middle drags", "make it punchier", "the end feels weak") turns into a numbered list of exact changes, with numbers:

```
v2 changes (from: "the middle drags, and the end feels weak")
1. Scene 4 "moment": 6.5 → 5.0 s; camera push starts at 1.8 s (was 2.2 s)
2. Scene 5 "payoff": headline "Every approval on record." → "Every decision, on record."
3. Scene 6 "endcard": add 0.8 s hold on the tagline; logo impact SFX moves to 0.1 s
```

Show the list, get a yes (or corrections), then apply it, re-run the checker and regenerate the board. Keep each list in `storyboard.md` under "Revisions", so every version can be traced to what the user actually said. The same applies to feedback on stills and renders in phases 4 and 5.

Don't start phase 4 until the user approves. "Looks good", "go", "approved", "ship it" count. Silence doesn't.

## Phase 4: Build

Read [references/remotion.md](references/remotion.md) for the project setup, the starter, and the composition patterns. Read [references/style.md](references/style.md) for type, colour, motion, camera, cursor and callouts. For narrated films also read [references/narration.md](references/narration.md) **before** building, because in a narrated film the voice sets the timing and the picture follows it.

1. Copy the starter: `<skill-dir>/assets/remotion-starter/` → `video/<slug>/remotion/`, then `npm install`. The starter reads `storyboard.json`, so the board you approved is literally what drives the film.
2. Build the scenes. Recreate product UI as React components using real labels and the product's own fonts and colours (from phase 0), or use real screenshots/recordings when the user prefers and the data is safe (see [references/data-and-claims.md](references/data-and-claims.md)).
3. Apply the named look: its palette and fonts go into `brand`, its motion values into the scenes, and its texture into `look.film` (grain, vignette, light leak, grade), which the starter's `<FilmLook>` overlay renders. This "filmed" layer is what makes a render feel shot rather than generated, but it costs render time; see remotion.md.
4. Audio: see [references/audio.md](references/audio.md). It reuses /brag's licensed music, CC0 SFX and beat-cue analyzer when /brag is installed.
5. **Preview with stills before any full render.** Render one still per scene at its key moment (`node scripts/stills.mjs`), look at them yourself, and show the user the 3–4 most important. It catches most problems for a fraction of the render time. Check the stills against the "avoid" list too: defaults creep back in.
6. Then do a full render. Use `--concurrency` and render in the background for anything over about 30 s.

## Phase 5: QA

Read [references/qa.md](references/qa.md). In short:
- **Timing and reading:** re-run `check_storyboard.py` on the final JSON (after any edits during build).
- **Pops:** `python <skill-dir>/scripts/qa_pops.py out/<film>.mp4 <cut times>` flags single-frame flashes (usually a double exposure in a transition).
- **Look at frames yourself**: one per scene, plus every transition midpoint. Check safe zones, overlaps, cut-off text, legibility.
- **Claims and data:** every on-screen claim traces to something real; no real people's names; disclaimers present. Use the checklist in data-and-claims.md.
- **Audio:** loudness (about −16 LUFS for social), voice audible over music, SFX on the right frames.

Fix, re-render only what changed, and record what you checked in `qa/report.md`. Be honest in the report about what you couldn't check (for example "nobody has watched it with sound yet").

## Phase 6: Deliver

1. Masters: H.264 MP4, `yuv420p`, `+faststart`, AAC 48 kHz. Normalize loudness last, without re-encoding the picture: `python <skill-dir>/scripts/finalize_audio.py out/<film>.mp4 out/<film>-final.mp4` (−16 LUFS, true peak ≤ −1.5 dB). For narrated films also a music-only master and an `.srt`.
2. Cuts and crops: `python <skill-dir>/scripts/cutdown.py <spec.json>` makes 15/30 s cuts in 16:9, 1:1, 4:5 and 9:16 without cropping text off (each segment names the region that holds its text). Spec format is in qa.md.
3. A poster frame (the moment that sells) as a JPG.
4. `share-copy.md`: a post for each platform the user named, written in plain language.
5. **Update `video/STUDIO.md`.** If it didn't exist, create it from `<skill-dir>/assets/STUDIO.template.md` using what this film settled (brand, look, avoid list, motion limits, words, data rules, voice, music). If it did, add only what changed, plus one line under "Lessons from past films" for anything that went wrong or right ("client tagline needs a 2.7 s hold"). Show the user the diff in one short message; it's their brand, so they approve what becomes a rule.
6. Summary to the user: what was made, where the files are, how long each is, what was checked and what wasn't, and the credits the music or voice need.

## Working with other skills

See [references/integrations.md](references/integrations.md) for details.
- **/watch**: use it to study any reference video the user gives, and produce a beat-by-beat breakdown that feeds the concept. Ask it pointed questions (pacing, beats, type, transitions), not "describe this video".
- **/brag**: borrow its music library, SFX and beat-cue analyzer. Hand off to it entirely when the user wants a quick 15–25 s brag with no interview, or when Remotion's licence is a problem (it renders with HyperFrames). You can still give it this skill's approved storyboard as its plan.

## Principles worth remembering

- **Clarity beats cleverness.** If a viewer can't say what the product does after watching once with the sound off, the film failed.
- **Budget reading time before you lock timings.** Real text always needs longer than it feels like it does.
- **Plan the cuts from the start.** If the 9:16 and 1:1 versions matter, keep important text inside the centre safe area from the first storyboard.
- **Real data has quirks.** Capture it to text first, list anything inconsistent, and keep those values off screen.
- **Never invent proof.** No made-up stats, customer logos, testimonials, certifications or integrations. Industry figures only with a source on screen.
- **Ask, then act.** Ask the user about taste and claims. Make the craft decisions yourself and explain them briefly.
