---
name: sitecraft
description: Design, build, restyle, critique and check websites so they look chosen for their audience, not generated. Use when the user asks for a website, landing page, product or launch page, portfolio, event page, docs or article page, dashboard or app screen, or asks to redesign, polish, critique, audit or fix how a page looks, reads or behaves ("make it bolder", "calmer", "fix the spacing", "it looks like AI made it", "make it work on phones"). Ships a zero-dependency checker that flags default-AI design habits, accessibility and layout problems, and screenshots the page at desktop, tablet and phone sizes in the user's own Chrome.
---

# sitecraft: websites that look chosen

Most generated pages look alike because every choice fell back to a default: the same font, the same purple
gradient, three icon cards, a badge over the headline. sitecraft replaces each default with a decision that comes
from **this** audience and **this** brief, then checks the result like a design director and a QA engineer would.

Two rules outrank everything below:

1. **The brief wins.** Fonts, colours, era, tone or layout the user named are kept, even where this skill would
   choose differently. Your taste fills the gaps; it never overrides what they asked for.
2. **Facts come from the user.** Prices, numbers, customers, quotes, features and claims are theirs. Never invent
   them. Where a layout needs material that doesn't exist yet, write a clearly labelled sample and list it for them
   to replace.

## Tools

The checker ships with this skill (`scripts/cli.mjs`, Node 20+, no npm packages). Use either form:

```bash
node <this-skill-folder>/scripts/cli.mjs doctor      # folder of this SKILL.md
npx -y github:aimwear23/sitecraft doctor             # straight from GitHub
```

Below, `sitecraft` means either form.

| Command | What it does |
|---|---|
| `sitecraft init <folder>` | Starter `index.html`, `styles.css` and `site.md` (the brief) |
| `sitecraft lint <file or folder>` | Static check of HTML and CSS: default-AI habits, accessibility basics, copy clichés. No browser needed |
| `sitecraft shot <file or url>` | Screenshots at 1440, 834 and 390 px wide into `.sitecraft/shots/`, plus `sheet.png` with all three side by side |
| `sitecraft check <file or url>` | `lint` plus checks in a real browser at each width: sideways scrolling, clipped text, contrast, tiny text and tap targets, line length, broken images, fonts that failed to load, script errors |

`shot` and `check` need a Chrome-family browser (Chrome, Chromium, Edge or Brave; set `SITECRAFT_CHROME=/path` if it
is somewhere unusual). If none is installed, say so and keep working with `lint`; don't download browsers yourself.
Every finding has a code; `references/checks.md` says what each means and how to fix it.

## Pick the path

- **New page or site** → the full loop below.
- **Change to an existing page** ("bolder", "fix mobile", "polish") → read the code first, then the matching move
  in `references/moves.md`. Keep its identity, copy and behaviour; change only what was asked.
- **Redesign** ("start over", "it looks generic") → the full loop, keeping the content, facts and functions and
  treating the old look as what to move away from.
- **Review only** ("critique", "audit", "what's wrong with it") → `references/critique.md`; report, don't edit,
  unless they ask for fixes.

## The loop

### 1. Brief: write `site.md`

Read the project first: existing code, styles, brand files, assets, and any `site.md`. Then write or update
`site.md` at the project root with what you know and ask **only** what you can't find and can't sensibly assume
(at most three questions, in one message). Template: `references/brief.md`. It records:

- who visits, where and on what device, and the one thing the page must get them to do or understand;
- the **mode**: *Sell* (decide and act: landing, product, pricing, event), *Use* (do a task: app, dashboard, tool),
  *Read* (understand: docs, article, guide) or *Show* (look: portfolio, gallery, showcase). The mode sets how loud
  the design may be: Sell and Show commit hard; Use and Read show craft as precision and calm;
- the user's facts, word for word, and anything fixed (stack, brand colours, fonts, legal text).

### 2. Direction: find the world

This step is what separates a chosen page from a default one. Do it in writing, in `site.md`, before any code.
Full method and worked examples: `references/direction.md`.

1. **Name the rut.** Write the page this category always gets (SaaS: dark, purple glow, three feature cards;
   café: cream, thin serif, latte photo) and its predictable opposite. Both are off the table unless the brief asks.
2. **Mine the audience's world.** List six real things the audience knows by heart: objects, places, printed
   matter, signage, rituals, tools of their trade, the way their world looked before the web. For each, one line on
   why it fits and one on how it looks (ground, colours, letterforms, its one signature detail). Span at least three
   kinds of material; if four are the same kind, dig further.
3. **Choose one** and write the **direction card**: palette (taken from that material, with roles: ground, ink,
   accent, quiet), type (one display voice and one text face, real fonts you can load), the opening's composition,
   one signature moment (an interaction or motion that belongs to this world), and three things you will refuse.
4. **Commit.** Build one direction fully. Offer alternatives only if the user asked for options; then show each as a
   small sketch with the same anatomy, and never present the rut as one of them except as a plainly named
   "the usual" choice.

### 3. Plan the page

`references/composition.md` has openings, sequences and grids.

- **The opening passes the three-second test**: what it is, who it's for and the next step, readable at a glance.
  One subject or one typographic idea dominates. One short paragraph at most. One primary action.
- **Each section answers a new question** the visitor has at that point ("what is it?", "does it work for me?",
  "what does it cost?", "how do I start?"). A full site or landing page has **at least six distinct sections**
  besides navigation and footer, unless the user asked for less. Change scale at least once (a full-bleed moment,
  a dense table, a single huge line) so the page has rhythm, not a stack of equal boxes.
- Use and Read pages start inside the task or the content; no marketing opening.

### 4. Build

- **Tokens first.** Put the direction card into CSS custom properties: colours with roles, a type scale (about
  1.25 ratio for text, bigger jumps for display), a spacing scale, radii, shadows, easing. Everything else uses them.
- **Type** (`references/type.md`): load real fonts; body text 16–20 px with a 60–75 character measure; display
  sizes with negative tracking no tighter than −0.04em; one weight jump per level of hierarchy.
- **Colour** (`references/color.md`): from the material, not from habit. Text contrast at least 4.5:1 (3:1 for
  large text). Secondary text on a coloured ground is a tint of that ground, never neutral grey.
- **Copy** (`references/copy.md`): plain words, the user's facts, buttons that name what they do ("Book a table",
  not "Get started"). No slogans you made up, no invented proof.
- **Motion** (`references/motion.md`): one authored moment that belongs to the world, not a fade on every section.
  Ease out, short, and nothing moves under `prefers-reduced-motion`.
- **Real states**: hover, focus-visible, active, disabled, loading, empty, error; working links and forms; keyboard
  order; responsive from 360 px up, recomposed for phones rather than squeezed.
- Refuse the defaults in `references/tells.md` (the linter flags most of them) unless the brief asks for one.

### 5. Check, look, fix

1. `sitecraft lint .` → fix every ✖, treat ⚠ as real unless the brief explains it.
2. `sitecraft check index.html` → fix what the browser found.
3. `sitecraft shot index.html` → **open the screenshots and the sheet and look at them yourself.** Judge the
   opening at each size like a poster, then scroll the full pages. Score it with `references/critique.md`.
4. Fix the three worst things. Run check and shot again. Repeat once more if the score moved by less than you hoped.

### 6. Hand over

Tell the user, in a few lines: what you built and the direction you chose (one sentence on why it fits their
audience), where the files are, which content is sample material to replace, and anything you could not check. Offer
one or two moves from `references/moves.md` that would take it further.

## Moves for changes

When the user steers in words, map the request to a move and follow its steps in `references/moves.md`:
`bolder`, `calmer`, `simplify`, `retype`, `recolor`, `respace`, `animate`, `harden`, `adapt` (phones and screen
sizes), `clarify` (copy), `polish` (final pass), `critique`, `audit`. Name the move you're using in one line, apply
it to the part they named (a narrow target beats a whole page), then check and shoot.

## Stack

Match the project's stack and conventions (React, Vue, Svelte, Astro, Next, Tailwind, plain HTML). For a new site
with no stack named, write plain HTML and CSS with a small amount of JavaScript; it is the easiest to host, check
and hand over. With Tailwind, put the direction card into the theme config rather than scattering arbitrary values.
