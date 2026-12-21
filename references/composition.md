# Composition: openings, sequences, grids

## The opening

The first screen has one job: in about three seconds a visitor knows what this is, whether it is for them, and
what to do next. Test it by looking at a phone-width screenshot for three seconds and saying those three things
out loud.

- **One dominant thing.** A subject (product, place, person, object) or a typographic idea. Not a headline *and* a
  big image *and* a stat row *and* a logo wall competing.
- **Group the words.** Name, one-line offer, one supporting fact, one action, set as one block. Scattered words
  read as noise.
- **One primary action**, named for what it does. A quiet second link is fine.
- **Push detail down.** Prices with their terms, feature lists, testimonials and logos belong further down where
  the visitor is ready for them, unless the brief puts them first.
- Openings that work, by mode:
  - *Sell*: the object large with the offer set beside or across it; a single huge line of type in the world's
    display face; a scene (photo or drawing) with words placed into a calm part of it.
  - *Use*: no opening. Land on the current state and the main control.
  - *Read*: title, one-line summary, author/date or version, and the start of the content above the fold.
  - *Show*: the first piece of work, as big as the screen allows, with the name small.

## The sequence

List the visitor's questions in the order they'd ask them, and give each its own section. A section that answers
the same question as the one before it is padding; merge them.

Typical Sell sequence (adapt, don't copy): what is it → why it's different (one proof, shown, not claimed) → how
it works or what you get → who it's for / when to use it → evidence the user supplied (reviews, numbers, press) →
price or the decision detail → questions people ask → the action again with any practical detail (hours, address,
delivery) → footer.

Rules of rhythm:

- At least six distinct sections for a full site or landing page (navigation and footer don't count). Fewer only
  if the user asked.
- **Change scale** at least once: one full-bleed image or colour field, one dense section (a table, a timetable, a
  spec list), one section with a single big line. Equal-height boxes all the way down read as a template.
- **Vary the layout grammar**: not every section is "heading, paragraph, three columns". Use a split, a list, a
  table, a timeline, a single column, an annotated image.
- **More space above a heading than below it**; tight inside a group, generous between groups.
- Carry one element of the world through the page (a rule style, a stamp, a colour band) so it feels like one
  object, not a collage.

## Grids and widths

- A 12-column grid with a fluid gutter (`clamp(16px, 2.5vw, 32px)`) handles most pages; break it on purpose.
- Text columns: 60–75 characters (`max-width: 65ch` on paragraphs). Wide screens get more margin, not longer lines.
- Content max-width 1200–1360 px for Sell pages; Use pages can go full width with a fixed sidebar.
- Use `clamp()` for type and spacing so phone and desktop are designed, not just shrunk.

## Phones are a separate composition

Recompose, don't squeeze. On a 390 px screen: the dominant thing stays dominant; side-by-side becomes stacked in
the order of importance; tables become labelled rows or scroll horizontally inside their own box (never the whole
page); navigation collapses to a menu button of at least 44 px; the primary action is reachable without hunting.
Check at 360 and 390 px. Nothing may cause the whole page to scroll sideways.

## Cards

A card is a container for one item in a collection the visitor compares or picks from (products, articles,
plans). It is not a way to make paragraphs look designed. Never put cards inside cards. Three identical
icon-heading-paragraph cards as a section is the most common generated layout; prefer a list, a table, a split with
one large example, or a sequence of numbered steps where order matters.
