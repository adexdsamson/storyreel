# Data, privacy and claims

A product film is a public statement by the user's company. Anything wrong on screen (a fake feature, a real person's name, an invented statistic) can embarrass them or worse. These rules exist because real projects hit each of these problems.

## Two kinds of data

**Real data, copied word for word.** Captured from a test or demo environment, never production unless the user says it's safe.
- Capture first, film second. Save what you'll show as text in `references/real-data/<screen>.txt`, with the source URL, the date and the role you were signed in as. Things may be left out; nothing gets rewritten.
- At the end of each capture, list its **DATA QUIRKS**: values that are inconsistent or would look wrong on screen. For example: "Upcoming Renewals 0" while contracts expire in 9 days; a total that doesn't match its rows; a misspelled row; a figure labelled "rank" that is really a price rank. Keep quirky values off screen, or swap to a record without them and label it honestly.
- If one record lacks data for a scene, use another record and show its own ID and name. Don't merge records into one fake record.

**Demo data, fully made up.** Realistic and consistent, obviously fictional on reflection: "Vendor A–D", "Acme Co", "Office Fit-out RFP", a first-name-only greeting ("Hi, Alex").
- Numbers should add up across scenes. If the dashboard says 12 open contracts, the list can't show 9.
- Avoid names of real companies or people.

## Never on screen

- **Real people's names, emails, avatars or signatures.** Remove them from evaluator, owner, approver, comment-author and activity-feed fields; use neutral avatars.
- **Client or customer names** unless the user confirms permission (their own demo records may be fine; ask).
- Passwords, tokens, internal URLs, IDs that reveal something private.

Never type real credentials when capturing; ask the user to sign in themselves.

## Claims

- **Only what the product actually does**, traced to code, a page or the user's word. Put each label and claim in the storyboard's Facts check table with its source.
- **No invented proof:** no made-up percentages, time savings, customer counts, testimonials, logos, awards, certifications (SOC 2, ISO…) or integrations.
- **Industry statistics** only with a credible source shown on screen in small type ("Source: …, 2025").
- **Use the client's words.** A tagline the user supplies is used verbatim, even if you'd write it differently. Give it enough reading time.
- **Real AI outputs** shown as verbatim excerpts, cut at natural boundaries, with any "cut off" notices or tool chatter removed. Don't polish what the AI said.
- Words to avoid unless the user insists: "seamless", "revolutionary", "#1", "best-in-class", "agentic" (if competitors own it), "streamline".

## Disclaimers

Small (about 16 px at 1080p), low-contrast (white at 0.34–0.4 alpha on dark), in a corner, on screen throughout when they apply:
- "Screens simulated." when UI is rebuilt or the data is demo.
- "Sequence shortened." when steps were skipped or sped up.
- "Voice is AI-generated." for synthetic narration.
- "For illustrative purposes." for mock documents ("Illustrative demo document" on the document itself).

Combine them into one line: "Screens simulated, sequence shortened. Voice is AI-generated."

## Checklist before delivery
- [ ] Every UI label and claim on screen has a source in the Facts check.
- [ ] No real person's name, email or face anywhere, including tiny text in dense UI (zoom in on the stills).
- [ ] Data quirks are kept off screen.
- [ ] Numbers are consistent across scenes.
- [ ] Industry figures carry their source on screen.
- [ ] Disclaimers present and legible.
- [ ] Product name spelled exactly as the brand spells it (e.g. "AcmePro", not "Acmepro").
- [ ] Credits for music, voice and fonts recorded.
