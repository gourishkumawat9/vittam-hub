# Self-hosted fonts

The site's typeface, served from this folder through `next/font/local`
(see `src/lib/fonts.ts`) so builds never depend on downloading from Google
Fonts.

| File | Family | Weights | Used for |
|---|---|---|---|
| `Inter-latin.woff2` | Inter | 400–700, optical size 14–32pt | Everything: headings, interface, body text and numbers (with tabular figures) |

One family since December 2026, when the owner asked for typography inspired
by Apple's (`docs/02-design-system.md`, "Typography"). Apple's own San
Francisco can't be used here: its licence covers apps on Apple systems, not
websites. Inter is the closest open relative, and its optical-size axis does
what San Francisco does, a tighter cut for headings and a roomier one for
small text. It replaced Source Serif 4 (headings) and Manrope (the rest), and
one file is a third smaller than the two were.

It is the family's official variable font from
[google/fonts](https://github.com/google/fonts), limited to those weights and
subset to Google's "latin" range plus ₹ (U+20B9) and arrows (U+2190–2199),
without Inter's alternate letterforms. It is under the SIL Open Font License
1.1; the licence is in `licenses/` and must stay with the file.

## Rebuilding

To change weights or characters, edit `tools/make_fonts.py`, then run this
from `apps/web/src/fonts`:

```sh
python3 -m venv /tmp/ftenv && /tmp/ftenv/bin/pip install fonttools brotli
mkdir -p /tmp/fonts-src
curl -sSL -o "/tmp/fonts-src/inter__Inter[opsz,wght].ttf" \
  "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf"
/tmp/ftenv/bin/python tools/make_fonts.py /tmp/fonts-src .
```

Then update the `weight` ranges in `src/lib/fonts.ts` if they changed.
