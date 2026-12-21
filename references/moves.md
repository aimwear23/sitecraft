# Moves

A move is a named way to change an existing page. Map the user's words to one, apply it to the part they named,
keep everything else (identity, copy, behaviour), then `sitecraft check` and `sitecraft shot` and look.

| They say | Move |
|---|---|
| "make it pop", "too safe", "boring", "more personality" | bolder |
| "too much", "too loud", "busy", "calm it down" | calmer |
| "cluttered", "too long", "simplify", "cut it down" | simplify |
| "fonts are off", "hierarchy", "hard to read" | retype |
| "colours are off", "too grey", "needs colour" | recolor |
| "cramped", "spacing", "alignment", "feels messy" | respace |
| "add some animation", "feels static", "make it feel alive" | animate |
| "make it production ready", "edge cases", "errors" | harden |
| "fix mobile", "tablet", "responsive" | adapt |
| "the copy is weak", "labels", "error messages" | clarify |
| "final pass", "ship it", "make it perfect" | polish |
| "what's wrong with it", "review" | critique (`critique.md`) |
| "accessibility", "performance", "audit" | audit (`critique.md`) |

## bolder
1. Find the one element that should dominate (the subject, the main line, the main number) and make it clearly
   the biggest thing: scale ×1.5–2, more weight, more space around it.
2. Commit the palette: let the accent or ground take a whole band or section instead of appearing in specks.
3. Add one change of scale to the page (a full-bleed section, a single huge line) if there is none.
4. Push the world further: one more material detail from the direction card (a stamp, a rule style, a texture).
5. Don't add effects (glow, gradients, more animation). Bold is scale and commitment, not decoration.

## calmer
1. List everything competing for attention in the first screen; keep the one that matters and quiet the rest
   (smaller, lighter, lower contrast, or moved down).
2. Reduce accent use to actions only. Desaturate decorative colour by 20–40%.
3. Remove motion that isn't feedback or the signature moment.
4. Increase whitespace between groups, not inside them. Fewer borders; let space separate.

## simplify
1. For each section, write the visitor question it answers. Merge or cut sections that answer the same one.
2. Cut copy by a third: remove setup sentences, adjectives and repeated claims.
3. Remove decorative elements that carry no information (icons on every heading, dividers, badges).
4. One primary action per screen.

## retype
1. Check the faces against the direction card; load the real fonts if a fallback is showing (`font-missing`).
2. Rebuild the scale: body 16–20 px, a ratio of about 1.25, display jumps. Remove sizes that differ by only a few
   pixels.
3. Fix measure (`max-width: 65ch`), line height (body 1.5–1.7, display 0.95–1.1), tracking (tight for display,
   open for caps), `text-wrap: balance` for headings.
4. Fix punctuation and numerals (curly quotes, en dashes, tabular figures).

## recolor
1. Go back to the material in the direction card and resample the palette; name roles.
2. Replace greys with tints of the ground or ink. Check every text/ground pair for contrast.
3. Give the accent one meaning (act here). Status colours always come with a word or icon.
4. If the page is grey everywhere, add colour by section ground first, not by sprinkling accents.

## respace
1. Set or reuse a spacing scale (4/8-based or a fluid `clamp()` scale) and replace one-off values with it.
2. Tight inside groups (label and field, heading and its paragraph), generous between groups.
3. More space above headings than below. Align to one grid; fix ragged left edges.
4. Check at 390 px: padding at least 16 px each side; nothing touching the edges.

## animate
1. Pick (or confirm) the signature moment from the direction card and build it well.
2. Add feedback to every interactive element: hover, active, focus-visible, 120–200 ms, ease out.
3. Show change where something changes (rows that move, counts that update, panels that slide).
4. Wrap everything in the reduced-motion rule. Remove section fade-ins you didn't choose on purpose.

## harden
1. Long content: 3× longer names and headings, translations (German runs about 30% longer), long words and URLs.
2. Empty, loading and error states for every list, form and fetch; errors say what and how to fix.
3. Forms: labels, types, `autocomplete`, `inputmode`, validation messages next to the field, disabled-while-sending.
4. No JavaScript: content still readable. Slow network: images have dimensions, fonts swap.
5. Run `sitecraft check` and fix every ✖.

## adapt
1. Shoot at 360, 390, 834 and 1440 (`--widths 360,390,834,1440`).
2. Recompose phones: the dominant element stays dominant; reorder by importance; stack splits; tables become rows
   or scroll inside their box; menu collapses with a 44 px button.
3. Tap targets 44 px where possible; inputs 16 px font (no zoom on focus in iOS).
4. Check landscape phone and very wide (1920+) screens: more margin, not longer lines.

## clarify
1. Rewrite the opening line with the offer in plain words and one fact (`copy.md`).
2. Every button: verb + object. Every link makes sense alone.
3. Every error: what happened and how to fix it. Every empty state: what will appear and the first action.
4. Remove clichés (`copy-cliche`) and anything you can't back with the user's facts.

## polish
1. `sitecraft check` at all widths: zero ✖, every ⚠ fixed or explained.
2. States: hover, focus-visible, active, disabled, visited where relevant.
3. Details: favicon, title and description, selection colour, scrollbar and caret in the palette where it helps,
   underline offset, `text-wrap`, image dimensions, smooth font loading.
4. Look at the full-page screenshots top to bottom, at each width, and fix anything misaligned, orphaned or
   inconsistent with the direction.
5. Score with `critique.md` and report the result.
