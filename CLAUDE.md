# Notes for working on this site

## Art deco margin pattern

The professional skin has a gold pattern in the page margins, set in
`_theme/deco.scss`. **Fans** is the current choice. Three alternatives are kept
in the same file for switching back:

| `$deco-motif` | Pattern |
|---------------|---------|
| `fans`        | Overlapping scallop fans (current) |
| `diamonds`    | Nested diamond lattice (the first one built) |
| `chevrons`    | Stepped chevrons with pinstripes |
| `sunburst`    | Rays from the bottom corners; noticeably bolder than the rest |

To switch, change the `$deco-motif` line near the top of `_theme/deco.scss` and
re-render. Keep the unused patterns unless asked to remove them.

- `--ds-deco-strength` sets how strong the pattern is, `--ds-deco-clear` how far
  it stays from the content. The pattern is hidden below 1400px wide.
- The GeoCities skin is deliberately left without any of the deco accents.
  Ornaments therefore go in `_theme/deco.scss` (scoped away from GeoCities),
  not in `_theme/components.scss`.

## Motion

`_theme/motion.scss` holds page-load, hover and page-transition effects;
`assets/theme/motion.js` does the scroll reveals.

- Anything that moves sits inside `prefers-reduced-motion: no-preference` and
  excludes GeoCities.
- Content is never hidden by CSS alone: only elements the script has tagged,
  and only ones that start below the fold. New components to reveal go in its
  `SELECTOR` list.
- Move things with `translate`/`scale`, not `transform`, so entrances don't
  override hover effects.
- Page transitions morph the hero panel and its parts (kicker, title, chips,
  buttons, value boxes) between pages. Each `view-transition-name` must be
  unique on a page, or the browser cancels the transition. Arriving by a
  transition skips the page-load entrances, and moving within the site skips the
  margin-pattern fade; the classes for both are set in `_includes/theme-head.html`.

## GeoCities skin

A 1998 Furby fan homepage, all in `assets/theme/geocities/`. Everything
`enter()` in `geocities.js` adds, `exit()` has to remove.

The four `furby-*` slots are empty: no file ships for them, and a slot whose
file is missing hides itself (no gap, and no corner button until
`furby-idle.gif` exists). To fill one, save a file with that name in `gifs/`.
The other pieces are placeholder pixel art; replace them by saving over the
same filename. Heights are set in `geocities.css` and widths follow the art, so
the sizes below are a guide (badges are the exception: fixed 88×31).

| File | Suggested size | Shown at height | Where |
|------|-------------|-----------------|-------|
| `furby-dance.gif` (empty) | 32×40 | 80px | row of six under the banner |
| `furby-flank.gif` (empty) | 32×40 | 1.6em | either side of the page title |
| `furby-idle.gif` (empty) | 48×56 | 112px | bottom-right corner, clickable |
| `furby-talk.gif` (empty) | 48×56 | 112px | corner figure when clicked; optional, idle stays up without it |
| `under-construction.gif` | 40×32 | 64px | either side of the banner |
| `email.gif` | 24×20 | 40px | guestbook link |
| `badges/*.gif` | 88×31 | 31px | footer badge wall |

- Each GIF has a `-still.png` for reduced motion. Remake it with the GIF:
  `magick "name.gif[0]" name-still.png`. Without one, the slot stays hidden
  for visitors who ask for reduced motion.
- New art lands in the live site only once it is also in `docs/assets/theme/geocities/`
  (a render copies it there).
- `profile.jpg` replaces the home page portrait. To prepare a camera photo:
  `magick camera.jpg -auto-orient -resize 640x640 -strip profile.jpg`
- `cursor.png` (hotspot 0,0) and `cursor-link.png` (hotspot 9,1): 32×32 at most.
- Music goes in `audio/furby_theme.mp3`, rendered from a MIDI. Until it is
  there the player says "MIDI not found". Public-domain or self-written tunes only.
- No frame should change colour faster than about every 0.34s.

## Placeholders

`.placeholder` blocks mark text still to be written. They are meant to show on
the rendered site: don't hide them.

## Talks

Each talk page needs `date` and `kicker` in its front matter; `talks/index.qmd`
lists them automatically (`when` overrides the displayed date). The home page's
"Latest talk" card is written by hand in `index.qmd`.
