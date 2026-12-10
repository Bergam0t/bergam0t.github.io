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

## Placeholders

`.placeholder` blocks mark text still to be written. They are meant to show on
the rendered site: don't hide them.

## Talks

Each talk page needs `date` and `kicker` in its front matter; `talks/index.qmd`
lists them automatically (`when` overrides the displayed date). The home page's
"Latest talk" card is written by hand in `index.qmd`.
