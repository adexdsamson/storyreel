# The interview (phase 1)

The aim is a shared understanding of the film before anything is built. It's adapted from the "grill with UI" approach: ask small batches of independent questions, give each one an honest recommendation, and stop once every decision that matters is settled.

## Contents
1. How to ask
2. Question order and bank
3. When to stop
4. brief.md format

---

## 1. How to ask

**Look first, ask second.** Before each round, check whether `video/STUDIO.md`, the repo, the site, the reference video or an earlier answer already settles the question. Anything in `STUDIO.md` is settled brand taste: don't re-ask it unless this film needs to break a rule, and then ask about that one rule. If it does, don't ask. Mention what you found in the next question instead ("Your theme uses Inter and #2A4467, so I've assumed those").

**Rounds of 1–3 questions.** Put questions in the same round only when they don't depend on each other. "Who is it for?" and "Where will it be posted?" can share a round. "Which template?" has to wait for "What's the one message?".

**Use `AskUserQuestion`.** Each question:
- `header`: a short chip, e.g. "Audience", "Length", "Voice".
- `question`: says what depends on the answer. For example, "Length and aspect ratio set how many beats we get and how text is laid out. Where will this mostly play?"
- 2–4 options. Put your recommendation first with "(Recommended)" in the label. The `description` gives the trade-off in a sentence, including the recommended option's weakest point.
- `preview` when seeing helps: a beat sheet for a template choice, an ASCII frame layout for an aspect ratio, a headline set in context, a sample line of narration.
- `multiSelect: true` only when options genuinely combine (deliverables, platforms). Never use it to dodge a real trade-off.

The user can always pick "Other" and type, so you don't need a catch-all option.

**Know whose call it is.** Each question is one of these:
- **Craft** (pacing, easing, transitions, safe zones). Decide yourself and mention it. Don't ask.
- **Clear call** (high stakes, one answer is clearly right, e.g. "no real customer names on screen"). Recommend firmly.
- **Close call** (high stakes, real trade-off, e.g. narrated vs not, 30 s vs 60 s). Recommend, and spell out both sides.
- **Taste** (voice, music, headline wording, colour mood). Offer options with "My lean:" and no hard recommendation. It's their brand.

**Weigh options on video axes.** When explaining trade-offs, think in these terms: **clarity** (will a cold viewer get it?), **hook** (will they stay past 3 s?), **brand fit**, **effort** (assets needed, render and iteration time), **reuse** (does it cut down well for other platforms?).

**When the user says "you decide"**, take your recommendations for the rest of that round, list what you chose in one line, and keep going.

---

## 2. Question order and bank

Ask in this order. Skip anything already answered. These are prompts for you, not a script to read out.

### Round A: purpose (usually one round)
- **Goal**: launch announcement, feature adoption, sales enablement, investor/demo day, app store, onboarding, changelog, ad. This drives everything else.
- **Audience**: who watches, what they already know, what they care about. "Head of procurement who's never heard of us" and "existing users who missed a feature" need different films.
- **Where it plays**: X/LinkedIn feed (muted autoplay, so captions or on-screen type matter), YouTube/site hero (sound on, longer is fine), app store (strict specs), sales call (narrated, longer), event screen.

### Round B: message
- **The one message**: offer 2–3 candidate sentences drawn from the product and the goal. This is the most important question in the whole interview. Push gently if the answer is a list of features: "If they remember one thing, which?"
- **The moment that sells**: offer 2–3 candidate moments from the product (the AI catching a risk, a report generating in one click, a before/after). This becomes the climax.
- **Proof available**: real numbers they can stand behind, customer quotes they have permission to use, or none. Never assume proof exists.

### Round C: format
- **Template or custom**: show 2–3 templates that fit the goal (from templates.md) with their beat sheets as previews. Recommend one.
- **Length**: tie it to the platform and template. Offer the template's natural length and one alternative.
- **Aspect ratio(s)**: 16:9 master plus which cuts. If vertical matters most, make vertical the master.
- **Narrated or not**: narrated suits explainers, demos and sales use, and needs sound on. Non-narrated suits feeds, launches and keynote-style reveals, and must work muted. If narrated: AI voice (Kokoro, free and local) or their own recording.

### Round D: look and sound
- **Look** (taste): offer 2–3 **named looks** from looks.md that fit the goal and brand (e.g. keynote-dark, editorial-serif, light-airy), each previewed as a frame mock with its palette, type and motion in one line. Never offer bare adjectives like "cinematic" or "premium". Skip if `STUDIO.md` has a house look.
- **Avoid by name** (`multiSelect`): show the "defaults to avoid" list from looks.md and let the user tick what to rule out, plus anything they type. These go into the brief and later into `STUDIO.md`.
- **Brand**: confirm what phase 0 found (colours, fonts, logo). Ask only for what's missing.
- **Product visuals**: rebuilt UI in code (crisp, controllable, no private data; recommended), real screenshots or recordings (authentic, but data has to be cleaned), or a mix.
- **Music feel** (taste): from /brag's library or the user's own track, with the licence noted.
- **Voice** (taste, narrated only): 2–3 Kokoro voices described briefly. Offer to render a short sample line of each.

### Round E: data and claims
- **Real or demo data**: real data copied word for word from a test environment, or invented demo data ("Vendor A", "Acme Co"). Real is more convincing but needs a privacy pass.
- **Things to keep off screen**: people's names, client names, prices, anything under NDA.
- **Disclaimers**: "Screens simulated", "Sequence shortened", "Voice is AI-generated". Recommend the ones that apply.
- **Words to use and avoid**: the buyer's own vocabulary, and any banned words ("seamless", "revolutionary", "#1", unbacked percentages).

### Round F: deliverables (often merged into C)
- Which cuts (15 s, 30 s), which crops (1:1, 4:5, 9:16), captions file, poster frame, share copy, and for which platforms.
- Deadline or review steps (does anyone else need to approve the storyboard?).

---

## 3. When to stop

Stop when you can write the concept without guessing at anything important. Usually that takes 3–5 rounds; a well-briefed user may need one. Don't add questions to look thorough. Close with a short summary of the brief and move to phase 2.

---

## 4. brief.md format

```markdown
# <Product> video brief: <working title>
Date: YYYY-MM-DD · Status: locked | open questions remain

## Found (phase 0)
- Product: <one line>, spelled "<Exact Name>"
- Brand: colours <hex…> (<file>), fonts <…> (<file>), logo <path>
- Features seen: <feature> (<route/file>), …
- References: <link> → see references/<name>-breakdown.md

## Decisions
| # | Decision | Choice | Why | Kind |
|---|---|---|---|---|
| 1 | Goal | Launch announcement | New AI review feature ships 12 Dec | clear |
| 2 | One message | "Catch contract risks before you sign." | User's pick from 3 | close call |
| 3 | Narrated | No, music + type | Plays muted in LinkedIn feed | close call |
| … | | | | |

## Look
- Named look: keynote-dark (with brand accent #… and Manrope headlines)
- Avoid by name: purple gradient blobs, glassmorphism, sparkles, typewriter headlines

## Proof and claims
- Can show: …
- Must not show: …
- Disclaimers: …

## Deliverables
- Master: 1920×1080, ~30 s · Cuts: 15 s 1:1, 15 s 9:16 · Captions: n/a · Share copy: LinkedIn, X

## Deferred / open
- …
```

"Kind" is craft / clear / close call / taste. It tells you later which decisions the user owns and which you can change freely.
