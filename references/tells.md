# Tells: what makes a page look generated

Each of these is a default that shows up when nobody decided. None is forbidden if the brief asks for it or the
chosen world really contains it (a neo-brutalist world earns hard shadows; a frosted-glass product earns blur).
Unchosen, replace it. The code in brackets is what `sitecraft lint` or `check` reports.

## Colour and surface

| Tell | Why it reads as generated | Do instead |
|---|---|---|
| Purple-to-blue gradients, glows behind the hero [`ai-gradient`] | the single most repeated palette in generated UI | sample the palette from the world in `site.md` |
| Gradient text [`gradient-text`] | decoration standing in for hierarchy; often unreadable | weight, size, or one solid accent |
| Coloured glow around buttons and cards [`glow-shadow`] | light that comes from nowhere | a real shadow with an offset, tinted from the ground, or none |
| Frosted glass on every surface [`glass-default`] | blur as texture, not as an effect | solid surfaces; one glass moment if it means something |
| A coloured bar down one side of a rounded box [`side-stripe`] | the "callout" reflex | a full border, a tinted background, or a leading label/icon |
| Hard offset shadows outside a brutalist world [`hard-shadow`] | a borrowed style without its world | soft shadow, a border, or commit to the whole brutalist world |
| Dark mode because "it's tech" | theme chosen by category, not use | choose from where and when the page is read |
| Cream background for every "warm" brand | the other default | cream only when the material is cream paper |

## Type

| Tell | Do instead |
|---|---|
| Inter, Roboto, Arial or the system font as the only voice [`default-font-only`] | a display face from the world, a solid text face beside it |
| An italic serif word as accent in a headline ("Coffee, *reimagined*") | let the whole line carry the voice |
| Thin body text [`thin-body`], tiny captions [`tiny-font`, `small-text`] | 400+ for body, 12 px minimum, 16 px paragraphs on phones |
| Monospace labels as "technical" decoration | mono only for code, data, measurements |
| Uppercase tracked labels above every heading [`eyebrow-label`] | delete; make the heading say it |

## Layout

| Tell | Do instead |
|---|---|
| Three identical icon + heading + paragraph cards [`card-trio`] | a list, a table, a split with one large example, numbered steps when order matters |
| Cards inside cards [`nested-card`] | one container per item |
| Big-number stat row ("10,000+ customers", "4.9/5") [`check-claim`] | only numbers the user supplied, shown where they prove something |
| Section numbers 01 / 02 / 03 [`section-numbers`] | numbers only for real sequences |
| A pill badge above the headline ("✨ New") | put real news in the headline or below the opening |
| Everything centred, every section the same height | vary alignment and scale; change rhythm at least once |
| Logo wall of made-up companies | real logos from the user, or no logo wall |
| Modal for a task that doesn't need to interrupt | inline, a drawer, or a separate page |

## Icons and imagery

| Tell | Do instead |
|---|---|
| Emoji as icons [`emoji-icon`] | one SVG icon set, one stroke weight, or no icons |
| An icon in a rounded tinted square above every heading | icons only where they help scanning |
| Stock "team at laptop" photos, abstract 3D blobs | the user's photos; drawings or diagrams made for this page; or type alone |
| Sketchy hand-drawn SVG scenes | real illustration, clean geometric drawings, or none |
| Background grids and stripes with nothing to measure | texture only from the world (paper, a map, a chart) |

## Copy

| Tell | Do instead |
|---|---|
| "Elevate", "unlock", "seamless", "supercharge", "next-level" [`copy-cliche`] | say what it does in plain words |
| "Welcome to <name>" as the headline | the offer in one line |
| "Get started", "Learn more" on every button [`vague-action`] | verb + object: "Book a seat", "See prices" |
| Made-up testimonials, numbers, logos [`check-claim`] | the user's real ones, or a labelled sample |
| Lorem ipsum [`lorem`] | real copy, or a labelled sample |

## Behaviour

| Tell | Do instead |
|---|---|
| Every section fades up on scroll | one signature moment; everything else instant |
| Focus outline removed [`outline-removed`] | a visible `:focus-visible` style in the palette |
| Motion with no reduced-motion rule [`no-reduced-motion`] | the reduced-motion block in `motion.md` |
| Links to `#` [`dead-link`] | real destinations, or buttons for actions |
| Hover effects on things that can't be clicked | hover only on interactive elements |
