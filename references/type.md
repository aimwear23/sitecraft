# Type

Type carries most of a website's character. Choosing it from the direction card, not from habit, is the fastest
single improvement to a generated page.

## Choosing faces

- **One display voice from the world.** Match the letterforms of the material you chose: condensed grotesques for
  signage, tickets and packaging; wedge or slab serifs for old print and posters; geometric sans for modernist
  graphics; humanist sans for friendly civic signage; a high-contrast serif for fashion or editorial; a rounded face
  for enamel signs and toys.
- **One text face that reads well small.** Often a humanist or neo-grotesque sans, or a sturdy serif for long reads.
- **Mono only for code, data, measurements**, never as "technical" decoration.
- Avoid using Inter, Roboto, Arial, Helvetica or the system UI font as the *only* voice of a Sell or Show page; they
  are good text faces, but alone they are the sound of no decision. On Use pages a neutral sans is often right.
- System fonts and "closest installed font" are not a display voice. Load the real face (Google Fonts, Fontsource,
  or self-hosted `woff2` with its licence) and preload the display weight.
- Two families is the normal maximum. A third needs a reason (code, a second script, a logotype).

Pairings that work as starting points (not a menu to pick blindly): Barlow Condensed + Source Serif; Archivo
Narrow + Public Sans; Fraunces + Instrument Sans; Bricolage Grotesque + Literata; Space Grotesk + IBM Plex Sans
(Use pages); Young Serif + Work Sans; Big Shoulders Display + Karla; Familjen Grotesk + Newsreader.

## Sizes and the scale

- Body 16–20 px (`1rem`–`1.25rem`); never below 16 px for paragraphs on phones.
- A scale of about 1.2–1.25 for text levels, and bigger jumps (×1.5–2) into display sizes. Fluid with `clamp()`:
  `font-size: clamp(2.5rem, 6vw + 1rem, 6rem);`
- Display maximum around 6–8 rem; larger only as a deliberate poster moment.
- Hierarchy needs a clear step at each level: size *or* weight *or* case, and preferably two of them. Five sizes
  that differ by 2 px are one size.
- Small text (captions, labels) at least 12 px, better 13–14 px.

## Spacing inside type

- Line height: body 1.5–1.7, headings 1.0–1.2, large display 0.9–1.05.
- Tracking: display sizes tighten (−0.01 to −0.03em; never past −0.04em); small caps and all-caps labels open up
  (+0.04 to +0.08em). Body text stays at 0.
- Measure 60–75 characters for paragraphs: `max-width: 65ch`.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs.
- Use real punctuation: curly quotes, apostrophes, en dashes in ranges, the multiplication sign in dimensions,
  non-breaking spaces between numbers and units.
- `font-variant-numeric: tabular-nums` wherever numbers line up (prices, tables, timers).

## Common faults

- Thin weights (100–300) for body text or on coloured grounds: hard to read.
- Centred paragraphs longer than three lines.
- All-caps paragraphs.
- Italic accent word in a serif headline as decoration ("Coffee, *reimagined*"): a generated-page habit.
- Headlines that wrap one orphan word onto the last line: fix with `text-wrap: balance` or rewrite.
- Text over a busy photo with no calm area or scrim.
