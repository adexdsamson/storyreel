# Storyboard (phase 3)

The storyboard is the contract between you and the user. Two files say the same thing for two readers:
- `storyboard.md` for people: easy to read and comment on.
- `storyboard.json` for the build: the Remotion starter reads it directly, and the scripts check it.

Write the JSON first, then the markdown from it, so they never disagree. When the user asks for changes, edit the JSON and regenerate.

## Contents
1. storyboard.json schema
2. storyboard.md layout
3. Rules a good board follows
4. The visual board (storyboard.html)
5. The approval gate

---

## 1. storyboard.json schema

```jsonc
{
  "version": 2,                          // bump on every revision the user sees
  "changeNote": "Hook shortened to 2.5 s; stat scene added",
  "title": "Acme Review: catch risks before you sign",
  "slug": "acme-review-launch",
  "template": "feature-spotlight",       // id from templates.md, or "custom"
  "message": "Catch contract risks before you sign.",
  "narrated": false,
  "targetDuration": 30,                  // seconds; the checker warns if the total drifts >10%
  "fps": 30,
  "formats": {                           // first entry is the master; others are native re-layouts
    "16x9": [1920, 1080],
    "9x16": [1080, 1920]
  },
  "brand": {
    "bg": "#05080F", "bg2": "#0B1626",   // background gradient
    "fg": "#FFFFFF", "muted": "#9AA7B8",
    "accent": "#D9AE55",                 // one accent; key words in headlines use it
    "font": "Inter",                     // headline font (local file in remotion/public/fonts)
    "uiFont": "Inter",                   // the product's own UI font
    "logo": "logo.svg"                   // file in remotion/public/
  },
  "look": {                              // a named look from looks.md, plus the starter's film layer
    "name": "keynote-dark",
    "avoid": ["purple gradient blobs", "glassmorphism", "sparkles"],
    "film": { "grain": 0.04, "vignette": 0.35, "leak": 0, "warmth": 0, "contrast": 1, "saturate": 1 }   // omit "film" for a clean digital look
  },
  "disclaimer": "Screens simulated. Sequence shortened.",   // or null
  "music": { "src": "music/track.mp3", "volume": 0.32, "startAt": 0, "credit": "Track by Artist (CC BY 4.0)" },
  "voice": null,                         // narrated: { "engine": "kokoro", "voice": "af_heart", "speed": 0.95 }
  "scenes": [
    {
      "id": "hook",
      "beat": "Hook",                    // the beat name from the template
      "duration": 2.5,                   // seconds (narrated films: may be stretched by voice_timeline.py)
      "type": "title",                   // title | ui | stat | quote | logo | custom
      "text": ["Contracts hide risks."], // statements on screen, shown together; each <= 8 words
      "highlight": ["risks"],            // words drawn in the accent colour
      "voice": null,                     // narrated: the written line (also the caption)
      "say": null,                       // narrated: pronunciation spelling, if it differs ("Acme Pro")
      "picture": "Black field. Headline rises in, word by word.",
      "motion": "Words rise 24 px, 0.08 s stagger, ease-out",
      "sfx": [ { "at": 0.1, "src": "sfx/drop_001.ogg", "volume": 0.5 } ],
      "region": null,                    // [x0,y0,x1,y1] in master pixels holding the text; used for cutdowns
      "assumed": [],                     // fields you guessed, e.g. ["picture"]; shown as "assumed" on the board
      "props": {}                        // anything the scene component needs (see below)
    }
  ]
}
```

**Scene types the starter ships with** (`remotion/src/scenes/`):

| type | Shows | Useful props |
|---|---|---|
| `title` | One or two headlines, word-by-word rise | `align`: "center"/"left", `size`: px override |
| `ui` | A product screen component inside a device frame, with optional camera push, cursor and callout | `screen`: component name in `src/ui/registry.ts`, `frame`: "browser"/"phone"/"none", `camera`: `[[t, zoom, x, y], …]`, `cursor`: `[[t, x, y, click?], …]`, `callout`: `{at, x, y, w, h, label}` |
| `stat` | A big number counting up with a label | `value`, `prefix`, `suffix`, `decimals`, `label`, `source` (shown small; required for any industry figure) |
| `quote` | A quote with attribution | `quote`, `by`, `role`; only real, approved quotes |
| `logo` | Logo lockup, tagline, CTA | `tagline`, `cta`, `url` |
| `custom` | Your own component | `component`: name in `src/scenes/registry.ts` |

Any scene can also take `keyAt` (seconds; where `stills.mjs` grabs its still), `hold: [at, seconds]` (freeze for reading time), `noEnter`/`noExit` (skip the dip), `drift: false` (no slow zoom). `ui` scenes take `portrait: {…}` / `square: {…}` overrides, `screenProps` (passed to the screen component) and `debugGrid: true`.

Times inside `props` (`camera`, `cursor`, `callout.at`, `sfx.at`) are **seconds from the scene's start**, so scenes can be moved or stretched without re-timing everything.

**Why scenes don't overlap:** each scene fades or wipes out over its last ~0.25 s and the next fades in over its first ~0.3 s, dipping through the background. Scene durations therefore simply add up to the film's length, and busy layouts never double-expose. That double exposure was the cause of the single-frame "pops" found in QA of a real client film.

## 2. storyboard.md layout

```markdown
# <Product> <film name>: <subtitle>   (v2: <change note>)

**Format:** 1920×1080 master + 9:16, 30 fps, ~30 s. Music and on-screen type, no narration.
**Template:** Feature spotlight · **Message:** "Catch contract risks before you sign."
**Look:** keynote-dark (looks.md): near-black navy, one gold accent, Inter 800 headlines of 2–5 words, product UI on a soft angled panel. **Avoid:** purple gradient blobs, glassmorphism, sparkles.
**Reference:** pacing only, from <link> (see references/<name>-breakdown.md). Nothing copied from its brand or wording.
**Disclaimer, on screen throughout:** "Screens simulated."

## Script and storyboard
| # | Time | On screen | Picture | Sound |
|---|---|---|---|---|
| 1 | 0.0–2.5 | **Contracts hide risks.** | Black field, words rise in one by one | Low pulse starts; soft drop on "risks" |
| 2 | 2.5–6.0 | **Acme reads every clause.** | Contract page slides up in a browser frame; camera pushes to clause 14 | Card slide on entry |
| … | | | | |

(Narrated films: replace "On screen" with "Voice / on screen" and put the spoken line first, the on-screen words second.)

## Headline options
1. Catch contract risks before you sign. (used)
2. …

## Sound and credits
Music: <track> by <artist>, <licence>. UI sounds: Kenney (CC0). Voice: <engine/voice, licence>. Fonts: <names, licence>.

## Facts check
| Scene | Claim or label on screen | Source |
|---|---|---|
| 2 | "Clause 14 · Liability cap" | src/pages/review/ClauseList.tsx |

**Kept off screen:** people's names, …
**Assumed (needs your OK):** scene 4 picture, …

## Revisions
### v2 (from: "the middle drags, and the end feels weak")
1. Scene 4 "moment": 6.5 → 5.0 s; camera push starts at 1.8 s (was 2.2 s)
2. …
```

## 3. Rules a good board follows

- **The hook lands by 3 s.** The first scene states the pain, a striking number, or the result. No logo intros, no slow fades from black.
- **One idea per scene.** If a scene needs "and", it's two scenes.
- **Headlines name what's on screen**, in 2–8 words. Longer copy goes in the voice or gets split.
- **Reading time is budgeted.** Each scene's text needs `max(1.6, chars/12 + 0.5)` seconds fully visible. Entry and exit take about 0.9 s of every scene, so a scene with a 30-character headline needs about 3 s. `check_storyboard.py` does the maths.
- **The moment that sells gets the most time**, usually in the last third, just before the logo.
- **Every UI label is real.** Take labels from the product's source or a capture. Invented features are the fastest way to lose the client's trust.
- **The end card holds** at least 2 s (logo, tagline, URL or CTA), longer if the tagline is long.
- **Narrated:** at most 3.5 words per second, the picture appears about 0.45 s before the words, and each line ends at least 0.15 s before the scene does.
- **Cuts in mind:** if there are vertical or square cuts, keep text inside the centre region and set `region` for each scene with text.

## 4. The visual board (storyboard.html)

`python <skill-dir>/scripts/storyboard_html.py storyboard.json` writes a self-contained page: a proportional timeline bar, one card per scene with a frame mock in the master's aspect ratio (headline set in the brand font and colours, picture note underneath), voice, sound, motion, and amber "assumed" tags. It loads nothing from the network.

Add `--stills <dir>` once phase 4 has produced stills (`<dir>/<scene-id>.png`), and the cards show the real frames instead of mocks. Re-share that version when the build changes something the user approved.

Open it for the user in the browser pane, or publish it as an artifact when they want to send it to someone.

## 5. The approval gate

Ask one clear question: approve the storyboard, or say what to change. Point out anything marked assumed. Version every revision with a one-line change note. If a change contradicts a locked decision in `brief.md` (say the user now wants a voiceover on a "plays muted" film), name the conflict and update the brief so the record stays true.

Approval covers what's on the board. If the build forces a real change (a scene must get longer, a screen doesn't exist), tell the user before rendering, not after.
