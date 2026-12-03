# Narrated films

Read this before building any narrated film. The big lesson from the films this skill came from: **in a narrated film the voice sets the timing and the picture follows it.** v1 timed the picture first and squeezed lines in. Lines raced, and changing the voice meant re-timing everything. v2 generated the voice first, measured it, and stretched each scene to fit. That made it possible to swap voices later without touching the animation.

## Contents
1. Writing the script
2. Show vs say (pronunciation)
3. Generating the voice
4. Voice-first timing
5. Captions
6. Mixing voice with music
7. Human recordings

---

## 1. Writing the script

- **Talk to "you"**, the person with the problem. "You've got five bids and one decision to defend", not "Users can compare bids".
- **Complement the picture, don't read it.** If the screen says "Clause 14 flagged", the voice says why that matters.
- **One point per scene**, building on the last.
- **Short sentences, spoken rhythm.** Read it aloud in your head. If you'd stumble, rewrite it.
- **At most 3.5 words per second** of scene time; about 2.5 sounds relaxed and premium.
- **Write the pauses.** Small gaps (0.15–0.8 s) between phrases are what make a synthetic voice sound directed instead of read.
- Avoid: "seamless", "revolutionary", "leverage", "streamline", "#1", and any number the user can't back up.

## 2. Show vs say (pronunciation)

Each scene's `voice` is what's written (and captioned). Add `say` when the voice should pronounce it differently, so captions stay correct while the voice sounds right. Real examples:

| Written (`voice`) | Spoken (`say`) |
|---|---|
| AcmePro | Acme Pro |
| RFIs | R F eyes |
| KPI | K P I |
| CAPEX and OPEX | cap ex and op ex |
| NCR | N C R |

Listen for brand names, acronyms, version numbers ("v2.4" → "version two point four") and URLs ("acme.io" → "acme dot I O").

## 3. Generating the voice

**Default: Kokoro through `kokoro-js`** (Apache-2.0 weights, runs on CPU in Node, works on Windows with no Python or espeak-ng). The starter ships `scripts/voice.mjs`:

```bash
cd video/<slug>/remotion
npm install kokoro-js        # once; first run downloads the ~90 MB model
node scripts/voice.mjs        # all narrated scenes
node scripts/voice.mjs hook   # just one scene
node scripts/voice.mjs --audition "One line to test" af_heart,am_fenrir,bf_emma
```

It reads `../storyboard.json`, generates each scene's line (using `say` when set), caches takes by text so unchanged lines aren't regenerated, and writes:
- `public/voice/<scene-id>.wav`
- updated scene `duration`s in `storyboard.json` (see section 4), keeping your original as `plannedDuration`
- `public/voice/captions.json` (phrase-level, seconds from film start) and `../out/<slug>.srt`

**Voices.** Offer the user 2–3 to choose from with `--audition` (taste question). Voices that worked or were tried: `af_heart` (warm, female, US), `am_fenrir` (deeper, male, US). `bf_emma`/`bm_george` give British options. Speed 0.9–1.0 for most lines, slower (0.85–0.9) for the close.

**Other engines**, if the user prefers:
- **Piper** (`pip install piper-tts`, GPL-3.0 fork): fast, lighter, more robotic. Check each voice's licence before commercial use.
- **The user's own premium voice** (ElevenLabs etc.): the user generates the files. Drop them in as human recordings (section 7). Don't call paid APIs without the user setting them up.
- **HyperFrames TTS** (via /brag): also Kokoro.

Credit the voice in the end card or description when the licence asks for it, and add "Voice is AI-generated." to the disclaimer.

## 4. Voice-first timing

For each narrated scene, `voice.mjs` sets:

```
duration = max(plannedDuration, ceil((LEAD + speech + TAIL) * 10) / 10)
LEAD = 0.45 s   (picture appears before the words)
TAIL = 0.55 s   (breath after the line before the scene changes)
```

Scenes only grow, never shrink, so on-screen reading time stays safe. After running it, re-run `check_storyboard.py`. It reports words per second and the new total length. If the film grew past its target, cut words, not pauses.

Inside a scene, the voice starts at `LEAD`. Anchor motion (camera pushes, cursor clicks, callouts) to the phrase being spoken: push in on the number *as it's said*. `captions.json` has each phrase's start and end, so you can read the times from there and put them into the scene's `props`.

## 5. Captions

- Burn captions into feed cuts: most social plays are muted. The starter's `<Captions>` component draws `captions.json` phrase by phrase in the lower third (or the vertical safe zone), and the `captions` flag in `storyboard.json` turns it on.
- Always deliver the `.srt` alongside the master too.
- One caption per phrase, at most about 42 characters per line, two lines at most.

## 6. Mixing voice with music

Render two masters: with voice, and music only (useful for the client and for other languages later).

Starter defaults: music at 0.30 ducked to about 0.12 while the voice speaks (an `interpolate` envelope from `captions.json`), voice at 1.0. If you mix in ffmpeg instead, the chain that worked:

```
voice:  highpass=f=70, acompressor=threshold=0.12:ratio=2.5, volume=1.8
music ducked under voice:  sidechaincompress=threshold=0.03:ratio=5:attack=40:release=500
final:  loudnorm=I=-16:TP=-1.5:LRA=12
```

Finish both masters with `finalize_audio.py` (audio.md). Then check the voice master really has the voice and the music-only master doesn't. A quick listen at three timestamps is enough, but say in the QA report if you only checked levels.

## 7. Human recordings

A real or premium voice is the single biggest quality upgrade for a narrated film. To use one, put `public/voice/<scene-id>.wav` files in place (one per scene, any sample rate) and run `node scripts/voice.mjs --measure-only`. It skips generation, measures the files, and re-times scenes the same way. Write captions from the script, since the user's reading may differ slightly. Listen and fix any line that drifted.
