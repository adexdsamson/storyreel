# Music and sound

A tasteful music bed plus a few well-timed sound effects almost always beats silence. Sound should support the edit, not draw attention to itself.

## Sources

**/brag's library (preferred when installed).** `~/.claude/skills/brag/assets/` (or wherever /brag is installed; find its `SKILL.md`) has:
- `music/`: five "Happy Beats / Business Moves" tracks by Sascha Ende (ende.app), **CC BY 4.0, credit required**. See its `music/README.md`. Precomputed beat and cue files are in `music/cues/<track>.music-cues.{md,json}`.
- `sfx/{interface,impact,casino,ui,keyboard}/`: Kenney.nl and other **CC0** sounds. `sfx/sfx-analysis.md` lists the safer picks.
- `references/audio.md`: a full catalogue of which SFX suit which moment. Read it when picking sounds.
- `scripts/analyze_music_cues.py`: beat and strong-cue analysis for **any** track (run with `uv run --project <brag>/scripts python …`).

Copy only the files you use into `remotion/public/music/` and `remotion/public/sfx/`.

**The user's own track.** Ask for the licence and keep a note of it next to the file (`public/music/LICENSE.txt`). Good free sources to suggest: Pixabay Music (no attribution, fine inside videos), YouTube Audio Library (check each track). Content ID claims can still happen, so keep the licence record.

**A synthesized score.** The films this skill came from used an original score made with ffmpeg/numpy (a bass pulse, a pad whose chord changes on each scene, soft "booms" at scene changes). It's licence-free and follows the story's shape exactly, but it's more work. Offer it when licensing is a concern and the user wants something bespoke.

## Picking and placing

- Match energy to tone: polished and keynote films are calm and steady; launch teasers are upbeat; problem stories can start tense and resolve on the turn.
- **Lock 1–3 big moments to strong cues** (the reveal, the moment that sells, the logo) within ±0.15 s. Smaller entrances may snap to nearby beats within ±0.1 s. Don't let beat-sync wreck reading time.
- Offset the track (`music.startAt`) so its energy lift lands on the reveal.
- Fade music in over ~0.5 s and out over the last ~1.5 s, ending on or after the logo.

## SFX on UI events

| Moment | Sound family | Volume |
|---|---|---|
| Cursor click | `ui/click*`, `interface/click_00*` | 0.4–0.6 |
| Card or panel lands | `interface/drop_00*`, `casino/card-place-*` | 0.4–0.6 |
| Status flips, chips tick in | `interface/click_003`, `ui/rollover*` | 0.3–0.45 |
| Scene cut with motion | `casino/card-slide-*` | 0.3–0.5 |
| Reveal | `impact/impactSoft_medium_*` | 0.5–0.7 |
| Logo lockup / success | `impact/impactBell_heavy_000` | 0.5–0.7 |
| Typing | `keyboard/keypress-*.wav`, randomized per character, thinned out | 0.25–0.35 |

Put the SFX at the **start** of its visual event (0–0.1 s before the first visible frame). In dense sequences, accent the first, last or strongest item, not every one. Polished films: 2–5 SFX in total. Energetic teasers: more.

## Levels

- Music bed 0.28–0.35 (never above 0.5), ducked to ~0.12 under voice.
- SFX 0.3–0.7.
- Target about −16 LUFS integrated for social, true peak below −1.5 dB. The render will rarely hit that on its own (a Kokoro-narrated test film came out at −22 LUFS), so finish every master with:
  ```bash
  python <skill-dir>/scripts/finalize_audio.py out/<film>.mp4 out/<film>-final.mp4   # --lufs -14 for YouTube-only
  ```
  It does a two-pass `loudnorm` plus a limiter and copies the video stream untouched. Don't use single-pass `loudnorm` on short films: in testing it hit −16 LUFS but overshot true peak to +2.2 dBTP.
- Balance within the mix (voice over music, SFX levels) is still your job in `storyboard.json`; normalization only sets the overall level.

## Credits

Put every credit the licences require in `storyboard.md`'s "Sound and credits", in the share copy or description, and in the end card when the user agrees. For example: "Music: Happy Beats / Business Moves Vol. 1 by Sascha Ende (CC BY 4.0). UI sounds: Kenney (CC0). Voice: Kokoro-82M (Apache 2.0)."
