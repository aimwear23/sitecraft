# Colour

Colour should come from the world you chose (the paper, the paint, the signage, the light) and every colour should
have a job.

## Building the palette

1. Sample three to five colours from the material in the direction card. Real materials are rarely fully saturated:
   kraft paper, enamel, brick, slate, brass, ink.
2. Give each a **role**:
   - *ground*: the page background (and a second ground for alternating bands, close in value);
   - *ink*: body text, very dark but often tinted toward the palette rather than pure #000;
   - *accent*: the one colour that means "act here" (buttons, links, focus); use it sparingly so it keeps meaning;
   - *quiet*: borders, dividers, secondary text, made by tinting the ground or ink, not by picking grey;
   - *status* (Use pages): success, warning, danger, info, each distinguishable without colour too (icon or word).
3. Write them as CSS custom properties with role names: `--ground`, `--ink`, `--accent`, `--quiet`.
4. Use `oklch()` when you need even steps (`oklch(62% 0.14 35)`), and `color-mix()` for tints:
   `color-mix(in oklch, var(--ink) 60%, var(--ground))`.

## Contrast

- Body text and placeholders at least **4.5:1** against their background; large text (24 px, or 19 px bold) and
  icons at least **3:1**. Check in the browser (`sitecraft check` measures rendered text).
- On a coloured ground, secondary text is a lighter or darker tint *of that ground*, never a neutral grey: grey on
  orange looks dirty and usually fails contrast.
- Focus rings must stand out against every ground they appear on (3:1 against neighbours).
- White text on a mid-tone accent often fails; darken the accent for buttons or use dark text.

## Light or dark

Choose from where and when the page is used, not from the category. A dashboard used all day in an office: light
or mid. An astronomy night page: dark (it is read in the dark). A developer tool is not automatically dark. If you
offer both, design both: re-tune the accent and shadows for dark, don't just invert.

## Habits to refuse

- The purple-to-blue (or pink-to-violet) gradient as brand colour, background glow or button fill.
- Gradient text. Use weight, size or a solid accent.
- Neon accents on near-black as a default "tech" look.
- Coloured glows around cards and buttons (zero-offset shadows with colour). Real shadows have an offset and are
  darker versions of the ground.
- A rainbow of category colours with no meaning.
- Pure #000 text on pure #fff for long reading on screens: slightly soften one of them.
- Cream as the background of every "warm" brand. Use it only when the material really is cream paper.
