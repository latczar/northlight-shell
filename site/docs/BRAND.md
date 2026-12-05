# Brand guide

The demo site uses the Northlight theme so it matches the staff console.

## Colours

| Token | Hex | Use |
| --- | --- | --- |
| `--charcoal` | `#1f2328` | Text, header, footer and dark sections |
| `--mist` | `#f6f8f8` | Light section backgrounds |
| `--teal` | `#0f766e` | Links, buttons and accents on light backgrounds |
| `--accent-hover` | `#0b5e58` | Button hover |
| Light teal | `#2dd4bf`, `#5eead4` | Accents on dark backgrounds only |
| `--muted` | `#5b6670` | Secondary text |
| `--line` | `#dde3e6` | Borders |

`test/site.test.mjs` checks the text colour pairs against WCAG AA (4.5:1). Add a pair there when you add a new text colour.

## Type

Headings use Manrope and body text uses Inter. Both are self-hosted from the `@fontsource-variable` packages, so visitors make no requests to font services. System fonts are the fallback.

## Marks

- Header wordmark: "KESTREL" over "GARAGE", set in Manrope.
- Footer and favicon: `assets/brand/kestrel-badge.svg`.
- Footer credit: the Northlight north star (`assets/brand/northlight-mark.svg`) with "Website managed by Northlight".

## Images

Photos are free Unsplash stock images (Unsplash Licence) of ordinary workshop scenes: a car on a lift, brakes, suspension, tyre fitting, an oil change, a roller door. They stand in for a fictional business, so pick ones with no watermarks, logos, signs, number plates or recognisable faces, and never caption them as the real premises or staff. `assets/photos.json` lists each one with its source page; `scripts/make-media.mjs` fetches 1600px and 800px WebP crops and records them in `assets/media.json`.

## Look and voice

The site should read like a real independent garage, not a tech product. Pages are light, with charcoal kept for the top bar, the booking band and the footer. Headings are plain statements without full stops or slogans. The phone number, opening hours and address are always close at hand.
