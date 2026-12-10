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
