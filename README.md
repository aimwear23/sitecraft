# sitecraft

**Websites that look chosen for their audience, not generated.**

sitecraft is an agent skill for Claude Code, Codex, Cursor and any agent that reads `SKILL.md`. It gives your agent
a design director's method and a QA engineer's checklist for building and fixing websites: landing pages, product
and event pages, portfolios, docs, dashboards and app screens.

<p align="center"><img src="docs/before-after.jpg" width="100%" alt="Left: a generated coffee landing page with a purple gradient headline, a pill badge, a glowing button and three emoji cards. Right: the sitecraft version, a kraft-paper coffee packet printed in brick red beside a large condensed headline."></p>
<p align="center"><i>Same brief, a filter-coffee roaster. Left: what an agent builds with no guidance (<code>examples/the-usual</code>, 5 errors and 25 warnings from the checker). Right: with sitecraft (<code>examples/filter-coffee</code>, clean).</i></p>

## What it does

- **Finds a direction instead of a default.** Before any code, the agent names the page this category always gets,
  then mines the audience's own world (the packaging they buy, the signs they read, the tools of their trade) for a
  complete visual system: palette, type, composition and one signature moment.
- **Plans the page around the visitor's questions.** A three-second opening, one section per question, a change of
  scale, and phones recomposed rather than squeezed.
- **Keeps it honest.** Your facts and words stay as you wrote them. Anything the layout needs that doesn't exist
  yet is a labelled sample, listed for you to replace. No invented reviews, numbers or logos.
- **Checks its own work.** A zero-dependency checker flags the habits that make pages look generated (gradient
  text, purple glows, eyebrow labels, three icon cards, emoji icons, stock phrases), accessibility basics, and, in a
  real browser at desktop, tablet and phone widths, sideways scrolling, clipped text, contrast, tiny text and tap
  targets, broken images and fonts that didn't load. Then it screenshots each width so the agent can look.
- **Takes direction in plain words.** "Bolder", "calmer", "simplify", "fix mobile", "polish", "critique": 13 moves
  with concrete steps.

## Install the skill

```bash
npx skills add aimwear23/sitecraft
```

Or copy this folder into `~/.claude/skills/sitecraft/` (Claude Code) or `~/.agents/skills/sitecraft/`.

Then ask your agent, for example:

> *"Use sitecraft to build a one-page site for our Saturday pottery classes in Pune. People should be able to see
> the class times and book from a phone. Our logo and photos are in assets/."*

The agent writes `site.md` (the brief and the direction), builds the page, runs the checks, looks at the
screenshots, fixes the worst three things and tells you what's sample content. After that, steer it like you would
a designer: *"make the opening bolder"*, *"the prices table is hard to read on phones"*, *"critique the pricing
section"*.

## Use the checker yourself

Needs Node 20+. `shot` and `check` also need Chrome, Chromium, Edge or Brave (set `SITECRAFT_CHROME=/path` if it
isn't found).

```bash
npx -y github:aimwear23/sitecraft doctor               # Node and browser
npx -y github:aimwear23/sitecraft init my-site         # starter index.html, styles.css, site.md
npx -y github:aimwear23/sitecraft lint my-site         # static checks, no browser
npx -y github:aimwear23/sitecraft check my-site/index.html
npx -y github:aimwear23/sitecraft shot my-site/index.html   # writes .sitecraft/shots/
```

`lint` reads HTML, CSS, JSX/TSX, Vue, Svelte and Astro files (including Tailwind class strings). `check` and `shot`
take a file or a URL, such as your dev server. `--widths 360,390,834,1440` changes the sizes, `--json` gives
machine-readable output, and the exit code is 2 when there are errors, so it can run in CI. Every code is explained
in [references/checks.md](references/checks.md).

```text
$ sitecraft lint examples/the-usual
✖ gradient-text      examples/the-usual/index.html:14
    Gradient text on ".hero h1". Use weight, size or one solid accent instead.
⚠ ai-gradient        examples/the-usual/index.html:16
    Purple/blue gradient on ".btn": the most common generated-page colour. Take colour from the site's own world.
⚠ card-trio          examples/the-usual/index.html:42
    3 identical icon + heading + paragraph boxes. The most common generated section; try a list, a table, a split
    with one big example, or steps.
⚠ eyebrow-label      examples/the-usual/index.html:40
    Small label "Why choose us" above the heading "Everything you need for the perfect cup". Delete it and let the
    heading say it.
…
```

## Examples

All three were built with the skill, pass `sitecraft check` at 1440, 834 and 390 px, and come with their `site.md`
so you can see the direction behind them. The businesses and events are made up; prices and details are samples.

**A filter-coffee roaster** (`examples/filter-coffee`): selling. The world is the printed paper coffee-powder
packet from old provision stores: kraft ground, one-colour brick print, condensed capitals. The signature moment is
a counter scale that dips as you pick 250 g, 500 g or 1 kg.

<p align="center"><img src="docs/filter-coffee.jpg" width="100%" alt="The coffee roaster page at desktop, tablet and phone widths"></p>

**A courier depot board** (`examples/dispatch-board`): a working dashboard. The world is road signage and the
paper consignment note: a green sign panel, route-code shields, status shown with words as well as colour. Rows
slide to their new place when a run changes status.

<p align="center"><img src="docs/dispatch-board.jpg" width="100%" alt="The courier dashboard at desktop, tablet and phone widths"></p>

**A star-gazing night** (`examples/sky-night`): an event. The world is a printed star atlas read by red torchlight
(observers use red light to keep their night vision, so everything you can press is red). A planisphere turns to
the sky of the evening.

<p align="center"><img src="docs/sky-night.jpg" width="100%" alt="The star-gazing event page at desktop, tablet and phone widths"></p>

## What's inside

```text
SKILL.md                 the method the agent follows
references/
  brief.md               site.md template and the four modes (Sell, Use, Read, Show)
  direction.md           finding the world, with worked examples
  composition.md         openings, section sequences, grids, phones, cards
  type.md  color.md  copy.md  motion.md
  tells.md               habits that make pages look generated, and what to do instead
  critique.md            scored review, five-visitor walkthrough, technical audit
  moves.md               bolder, calmer, simplify, retype, recolor, respace, animate, harden, adapt, clarify, polish
  checks.md              every checker code
scripts/                 the checker (Node, no npm dependencies)
templates/starter/       index.html, styles.css, site.md
examples/                the-usual, filter-coffee, dispatch-board, sky-night
test/                    npm test
```

## License

MIT. See [LICENSE](LICENSE).
