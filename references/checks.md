# Check codes

`sitecraft lint` reads HTML, CSS and component files without a browser. `sitecraft check` adds a real browser at
each width (default 1440, 834 and 390 px). ✖ error: fix it. ⚠ warning: fix it unless the brief explains it. ·
note: look at it.

## Static (lint)

| Code | Level | Meaning | Fix |
|---|---|---|---|
| `no-lang` | ✖ | `<html>` has no `lang` | `<html lang="en">` (or the page's language) |
| `no-viewport` | ✖ | no viewport meta | `<meta name="viewport" content="width=device-width, initial-scale=1">` |
| `no-title` | ✖ | no or empty `<title>` | name the page and the site |
| `h1-count` | ⚠ | no `<h1>`, or more than one | one main heading |
| `heading-skip` | ⚠ | heading level jumps (h2 → h4) | use the next level; style with CSS |
| `img-no-alt` | ✖ | image without `alt` | describe it, or `alt=""` for decoration |
| `button-no-name` | ✖ | button with no text or label | visible text, or `aria-label` for icon buttons |
| `input-no-label` | ✖ | form field without a label | `<label for>` (placeholders are not labels) |
| `dead-link` | ⚠ | links to `#` or `javascript:` | real destinations; `<button>` for actions |
| `vague-action` | · | "Get started", "Learn more", "Submit" | verb + object |
| `lorem` | ✖ | lorem ipsum in the page | real copy or a labelled sample |
| `copy-cliche` | ⚠ | stock marketing phrases | plain, specific words (`copy.md`) |
| `check-claim` | · | numbers, ratings and "trusted by" claims | confirm each came from the user |
| `gradient-text` | ✖ | text filled with a gradient | weight, size or a solid accent |
| `ai-gradient` | ⚠ | purple/blue gradient | palette from the world (`color.md`) |
| `glow-shadow` | ⚠ | coloured shadow with no offset | offset shadow tinted from the ground, or none |
| `hard-shadow` | ⚠ | solid offset shadow | soft shadow or border, unless the world is brutalist |
| `side-stripe` | ⚠ | thick border on one side of a box | full border, tint or label |
| `glass-default` | ⚠ | `backdrop-filter: blur` on 3+ rules | solid surfaces; one deliberate glass effect |
| `default-font-only` | ⚠ | only Inter/Roboto/Arial/system fonts | a display face from the world (`type.md`) |
| `tiny-font` | ⚠ | font-size under 12 px | 12 px minimum, 16 px for paragraphs |
| `thin-body` | ⚠ | body weight 300 or lighter | 400 or more |
| `eyebrow-label` | ⚠ | small uppercase label right above a heading | delete it; the heading says it |
| `section-numbers` | ⚠ | 01 / 02 / 03 labels | only for real sequences |
| `emoji-icon` | ⚠ | emoji used as icons | one SVG icon set |
| `nested-card` | ✖ | card inside a card | flatten |
| `card-trio` | ⚠ | 3–4 identical icon + heading + paragraph boxes in a row | list, table, split, steps (`composition.md`) |
| `outline-removed` | ✖ | `outline: none` with no `:focus-visible` style anywhere | a visible focus style |
| `no-reduced-motion` | ⚠ | animation or transition with no reduced-motion rule | add the block from `motion.md` |

## In the browser (check)

| Code | Level | Meaning | Fix |
|---|---|---|---|
| `page-overflow` | ✖ | the page scrolls sideways at that width; the widest element is named | find the fixed width, long word, wide table or negative margin; let it wrap or scroll inside its own box |
| `low-contrast` | ✖ | rendered text below 4.5:1 (3:1 for large text) against its rendered background | darken/lighten the text or the ground (`color.md`); text over images is skipped, check those by eye |
| `small-text` | ⚠ | rendered text under 12 px | raise it |
| `small-body` | ⚠ | paragraph under 15 px on a phone | 16 px or more |
| `long-lines` | ⚠ | paragraph lines over about 95 characters | `max-width: 65ch` |
| `clipped-text` | ⚠ | text cut off by `overflow: hidden`, or past the right edge | let it wrap; check long words and translations |
| `small-target` | ⚠ | tap target under 24×24 px on a phone | at least 24×24, ideally 44×44 (padding counts) |
| `broken-image` | ✖ | image failed to load | fix the path |
| `stretched-image` | ⚠ | image shown at the wrong aspect ratio | `object-fit: cover` or keep the ratio |
| `low-res-image` | · | image shown larger than its pixels | supply a larger file |
| `font-missing` | ⚠ | a font in use never loaded; a fallback is showing | fix the link or `@font-face`, check the family name |
| `js-error` | ✖ | an uncaught script error or console error | fix it |
| `failed-request` | ⚠ | a file or font request failed | fix the URL; offline previews can fail on remote fonts |

The check also prints the page height, the number of top-level sections and the heading outline; read the outline
as a table of contents: does it tell the visitor's story in order?

## What the checks can't see

They don't judge whether the direction fits the audience, whether the copy is true, whether the page is beautiful
or whether the opening passes the three-second test. That is what the screenshots and `critique.md` are for.
Contrast over images and gradients, text cut off by SVG clip paths or masks, motion quality, and keyboard order also need your eyes (tab through the page).
