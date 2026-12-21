# Motion

Motion should explain or reward, and it should feel like it belongs to the world. A page where every section fades
up on scroll feels generated; a page with one well-made moment feels designed.

## Budget

- **One signature moment** from the direction card (a stamp, a split-flap counter, a rotating chart, a scale that
  tips), placed where it carries meaning: usually the opening or the main decision.
- **Feedback everywhere**: hover, press, focus and state changes respond in 100–200 ms.
- **Nothing else** unless it helps understanding (showing where something went, what changed, what is loading).

## Timing and easing

- Small UI feedback: 120–200 ms. Larger moves (panels, reorders): 250–400 ms. Signature moments: up to about 1 s.
- Ease out for things entering (`cubic-bezier(0.2, 0.7, 0.2, 1)`), ease in for things leaving, ease in-out for
  things moving between two places. Avoid linear except for continuous loops, and avoid bouncy overshoot unless the
  world is playful.
- Start from a visible state: content must be readable if JavaScript or the animation never runs. Animate *from*
  an offset *to* the resting layout, not from `opacity: 0` with no fallback.
- Animate `transform` and `opacity` first; `clip-path`, `filter`, `backdrop-filter` and `mask` are fine when smooth
  and when they serve the world (a wipe, a reveal through a window).

## Accessibility

Every animation and transition sits behind a reduced-motion rule:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
}
```

Nothing auto-plays sound. Nothing flashes more than three times a second. Carousels and loops can be paused.

## Scroll

- Keep native scrolling. No scroll-jacking, no smooth-scroll libraries that change wheel speed.
- Scroll-driven effects (`animation-timeline: view()`) are fine for one moment; make sure the result at rest is
  complete.
- Sticky elements must not cover content on phones.

## Patterns that work

- A stamp or seal that lands on a confirmation (scale 1.3 → 1, rotate a few degrees, a tiny shake).
- A counter that rolls digits (split-flap or odometer) for one important number the user supplied.
- An object that moves from section to section (the packet that follows you down the page).
- Reordering rows that slide to their new position (FLIP) on a dashboard.
- A chart that draws its line once when it enters the screen.
