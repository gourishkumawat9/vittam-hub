# Self-hosted fonts

The site's two typefaces, served from this folder through `next/font/local`
(see `src/lib/fonts.ts`) so builds never depend on downloading from Google
Fonts.

| File | Family | Weights | Used for |
|---|---|---|---|
| `Manrope-latin.woff2` | Manrope | 400–700 | Interface: card titles, body text, buttons and numbers (with tabular figures) |
| `SourceSerif4-latin.woff2` | Source Serif 4 | 400–600, 32pt optical size | Page titles and section headings (`heading-*`, `font-display`) |

A serif for headings over one plain sans for everything else, as in
`docs/02-design-system.md`. Inter, IBM Plex Sans and JetBrains Mono were
dropped in November 2026; numbers use Manrope with `tabular-nums` instead.

It is the family's official variable font from
[google/fonts](https://github.com/google/fonts), limited to those weights and
subset to Google's "latin" range plus ₹ (U+20B9) and arrows (U+2190–2199).
Both are under the SIL Open Font License 1.1; the licences are in `licenses/`
and must stay with the files.

## Rebuilding

To change weights or characters, edit `tools/make_fonts.py`, then run this
from `apps/web/src/fonts`:

```sh
python3 -m venv /tmp/ftenv && /tmp/ftenv/bin/pip install fonttools brotli
mkdir -p /tmp/fonts-src
for p in "manrope/Manrope%5Bwght%5D.ttf" "sourceserif4/SourceSerif4%5Bopsz,wght%5D.ttf"; do
  name="$(dirname "$p")__$(basename "$p" | sed 's/%5B/[/; s/%5D/]/')"
  curl -sSL -o "/tmp/fonts-src/$name" "https://raw.githubusercontent.com/google/fonts/main/ofl/$p"
done
/tmp/ftenv/bin/python tools/make_fonts.py /tmp/fonts-src .
```

Then update the `weight` ranges in `src/lib/fonts.ts` if they changed.
