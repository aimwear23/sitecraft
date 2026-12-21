# Critique and audit

Use this to review your own work before handing it over, or when the user asks "what's wrong with it?". Look at the
screenshots from `sitecraft shot` (first screens and full pages at each width) and the findings from
`sitecraft check`. Report the biggest problem first.

## Score (0–4 each, 32 total)

| Area | 0 | 2 | 4 |
|---|---|---|---|
| **Opening** (three-second test) | can't tell what it is or what to do | clear after reading | what, who and next step in one glance at phone size |
| **Direction** | could be any site in the category | some choices from the world | every surface, face and colour belongs to one world the audience knows |
| **Hierarchy** | everything the same weight | headings clear, details muddy | the eye goes where the visitor needs, in order |
| **Type** | default faces, cramped or tiny | readable, little character | voice and legibility both; measure, rhythm, punctuation right |
| **Colour** | habit palette or contrast failures | coherent but generic | palette from the material, roles respected, all contrast passes |
| **Layout and rhythm** | stack of equal boxes | some variety | sections change scale and grammar; spacing groups things clearly |
| **Copy and truth** | clichés or invented claims | plain but vague | specific, the user's facts, actions named, samples labelled |
| **Works everywhere** | breaks on phones, no keyboard use | works, phone squeezed | recomposed for phones; states, focus, reduced motion, no check errors |

Below 20: rethink the direction or the opening before polishing. 20–27: fix the three lowest areas. 28+: polish.

## How to write the review

1. **One sentence verdict**: what works and the single biggest problem.
2. **The three fixes that matter most**, each with where (section, width), what's wrong, and the concrete change
   ("At 390 px the packet pushes the headline below the fold: put the headline first and shrink the packet to 70%").
3. **Check findings** that remain, grouped by code, only if they matter.
4. **Scores**, one line each.

Don't list twenty small things. Don't praise filler. Don't suggest changes that contradict the brief.

## Look at it as five visitors

Walk the page once as each; note where each one gets stuck.

- **In a hurry on a phone**, one thumb, bright sunlight: can they act within ten seconds?
- **First-timer** who doesn't know the jargon: does each section answer the question they have at that point?
- **Keyboard and screen-reader user**: tab through; is focus always visible and in order? Do images and buttons
  have names? Does the heading outline make sense read alone?
- **Sceptic**: is every claim backed by something real? Is anything invented?
- **Returning regular**: can they get straight to the thing they come for (order, hours, login, docs)?

## Audit (technical pass)

Rate each issue P0 (blocks use), P1 (hurts many visitors), P2 (hurts some), P3 (polish).

- **Accessibility**: contrast, focus, labels, alt text, heading order, `lang`, landmarks (`header`, `nav`, `main`,
  `footer`), skip link on long pages, motion respects reduced-motion, nothing depends on colour alone, zoom to 200%
  without loss.
- **Responsive**: 360, 390, 834, 1024, 1440 px; no sideways scroll; tap targets; tables scroll inside their box;
  sticky headers don't cover content; landscape phone.
- **Performance**: images sized and compressed (`width`/`height` set, `loading="lazy"` below the fold, modern
  formats), fonts limited to the weights used with `display=swap`, no large script for small effects, no layout
  shift when fonts or images load.
- **Robustness**: long names and translations, empty and error states, slow network, JavaScript off (content
  still readable), print if relevant.
- **Meta**: title, description, social preview image if it will be shared, favicon.
