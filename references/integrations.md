# Working with /watch and /brag

## /watch: learn from reference videos

Use it whenever the user gives a reference ("make it feel like this", a link to a competitor's launch, a video they admire). Describing a style in words produces generic, template-looking films; studying a real one gives you pacing, structure and vocabulary.

**How.** Invoke the `watch:watch` skill with the URL or path and a pointed question. Don't ask "describe this video". Ask for what you'll turn into a beat sheet:

> Give a shot-by-shot breakdown with timestamps: for each shot, what's on screen, the on-screen text (exact words and how many), how long it holds, how it enters and exits (cut, fade, push, wipe, morph), camera movement, and whether it's synced to a music hit. Then summarise: total length, number of shots, average shot length, the hook in the first 3 seconds, where the product first appears, type style (font feel, weight, case, size), colour palette, how the voice or music is used, and the end card.

For long references, use `--start/--end` to focus on the section the user likes. Raise `--resolution 1024` when on-screen text is small. If /watch is set up with the local engine, look at the frames yourself as well, because the transcript alone can't tell you about the visuals.

**Save** the breakdown to `video/<slug>/references/<name>-breakdown.md` and add a "What to borrow / What not to copy" section:
- Borrow: pacing, structure, transition grammar, type treatment, how the product is framed.
- Never copy: their brand, logo, wording, music, characters or distinctive signature shots. The film has to be the user's own.

Then use it in phase 2: map the reference's beats onto a template (or a custom arc) and cite it in `concept.md` ("pacing from <ref>: 9 shots, avg 2.6 s, logo at 70%").

**/watch can also review your own render.** After phase 4, run it on `out/<film>.mp4` with a question like "Where does the pacing drag or feel rushed? Is any text on screen too briefly to read? Any frame that flashes?" It's a fresh pair of eyes, useful after many renders when you've stopped seeing the film. Treat its answer as evidence to check, not a verdict.

## /brag: audio library, quick films, and the HyperFrames path

/brag turns a project into a 15–25 s launch video with HyperFrames (HTML + a headless browser renderer). It overlaps with this skill. Here's how they divide the work:

| Situation | Use |
|---|---|
| User wants a quick brag video now, no interview, no storyboard | Hand off to `/brag` entirely |
| User wants to shape the film, a storyboard, templates, narration, several cuts | This skill |
| Remotion licence is a problem (company of 4+ people without a Remotion licence) | This skill for phases 0–3, then render with /brag's HyperFrames pipeline |
| Any film made here | Borrow /brag's music, SFX and cue analyzer (see audio.md) |

**Handing an approved storyboard to /brag.** When rendering through HyperFrames, invoke `brag` and pass the approved storyboard as its plan: the scenes, timings, words, look and audio choices from `storyboard.md`, plus `--format`, `--duration` and `--voice` if narrated. Ask it to follow the storyboard rather than invent a new concept. Afterwards, run this skill's QA (phase 5) on its output. `qa_pops.py`, `cutdown.py` and the reading-time checks work on any MP4.

**Licence note for the user.** Remotion is free for individuals and companies of up to three people. Bigger companies need a company licence (at the time of writing: a "Creators" seat for manual or agent-assisted creation, or usage-based "Automators" pricing for automated rendering; check remotion.dev/license for current terms). HyperFrames, which /brag uses, has no such requirement. Raise this once, in phase 0, and let the user decide.
