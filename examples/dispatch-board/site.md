# Ringroad Couriers: depot board (made-up business, sample brief)

## Who and why
- Visitors: two dispatchers at a courier depot, on a desktop monitor all day, sometimes checking from a phone in the yard.
- The one job: see which runs are late or stuck right now and reassign or call the driver.
- Mode: Use (they do a task, many times a day).
- Success looks like: a late run noticed and acted on in seconds.

## Facts (sample, for the demo)
- 6 vans, about 40 runs a day, three statuses that matter: on time, running late, stuck (no movement for 20 minutes).
- Each run has a consignment number, a route code, a driver, stops done of stops total and an ETA back at the depot.

## Fixed
- Stack: plain HTML, CSS, JS (the real app would feed it from their tracking system).
- Must have: works on a 1440 monitor and a phone; colour is never the only signal.

## Direction
- Rut: dark mode, neon charts, glowing KPI cards with sparklines, a big "Welcome back" header. Opposite: an unstyled spreadsheet.
- World candidates:
  1. Road signage (green panels, white route shields, a highway grotesque): carries routes and directions.
  2. The paper consignment note (carbon copy, boxed fields, rubber stamps): carries each run's record.
  3. The depot whiteboard with magnets: carries the at-a-glance overview, but messy.
  4. The airport departures board: carries statuses, but suggests flights and dark mode.
  5. A train timetable: carries times and sequences.
  6. The driver's logbook: ruled lines, handwritten times.
- Chosen world: road signage plus the consignment note, because dispatchers think in routes and dockets.
- Palette: paper #f4f2ec, ink #191b19, signage green #0b6b3a (on time), amber #8a5a00 on #ffe3a3 (late), red #a3201b on #ffd9d4 (stuck), rule lines #c9c5b9.
- Type: Overpass (in the spirit of highway lettering) for headings, numerals and route codes; Overpass Mono for consignment numbers only.
- Opening: none. The page opens on the three counts and the table of runs.
- Signature moment: when a run changes status its row slides to its new place in the sorted table.
- Refuse: glow, gradients, decorative sparklines, a dark theme chosen only because it is a dashboard.

## Samples to replace
- All runs, drivers, numbers and times are invented.
