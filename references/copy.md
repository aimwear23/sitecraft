# Copy

Words are design material. Generated pages are recognisable by their copy before anyone looks at the colours.

## Voice

- Plain, concrete, specific. Write what the thing does and for whom, in words the visitor uses.
- Use the user's facts and wording exactly. Your job is to place and shorten, not to invent.
- One idea per sentence; short paragraphs; no more than one short paragraph in the opening.
- Read it aloud. If it sounds like an advert from nowhere, rewrite it.

## The opening line

- Name the thing and what it does, or the result it gives. "Filter coffee powder, roasted every morning in
  Malleshwaram" beats "Elevate your coffee ritual".
- Add one fact the picture can't tell ("Ground to order. Delivered in Bangalore within a day.").
- No setup questions ("Tired of bad coffee?") and no slogans you made up.

## Buttons and links

- Two to four words, verb + object: "Order a packet", "See the timetable", "Book a seat", "Download the report".
- A button does exactly what it says. "Send" sends; "Continue" is vague.
- Avoid "Get started", "Learn more", "Click here", "Discover" unless nothing more specific is true.
- Link text makes sense on its own (screen readers list links out of context).

## Forms, errors and states

- Labels above fields, always visible (placeholders are not labels).
- Errors say what's wrong and how to fix it, next to the field: "Enter a 6-digit PIN code", not "Invalid input".
- Say what happens after submit, and what the visitor gets (an email? a call?).
- Empty states explain what will appear and offer the first action.
- Never claim success you can't confirm.

## Proof and claims

- Numbers, customer names, logos, reviews, awards and press mentions come only from the user. If the layout needs
  them and they don't exist, use a visibly labelled sample ("Sample review: replace with a real one") and list it
  in `site.md` under "Samples to replace".
- No fake urgency (timers, "only 3 left") unless it is true and the user asked.
- No made-up commands, prices, features, integrations or guarantees.

## Phrases that mark generated copy

Cut or replace: unlock, elevate, empower, supercharge, seamless(ly), revolutionise, transform your, game-changer,
next-level, cutting-edge, state-of-the-art, world-class, best-in-class, take it to the next level, in today's
fast-paced world, look no further, we've got you covered, your one-stop, harness the power, built for the future,
redefine, reimagined (as a headline ending), "Welcome to <name>" as a headline. `sitecraft lint` flags the common
ones (`copy-cliche`).

## Labels and microcopy

- Section labels above headings ("FEATURES", "HOW IT WORKS") repeat what the heading says: delete them and make the
  heading say it.
- Numbered sections (01, 02, 03) only when order matters to the visitor (steps of a process).
- Navigation uses familiar words: Menu, Prices, Visit, Contact, Docs.
