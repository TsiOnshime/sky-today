# Design system: how to use it

Source: `docs/design/tilla/design-system.md` (Tilla Botanical Cookbook).
Tokens: `frontend/src/app/tokens.css`. Classes: `app/styles.css`. Components: `components/ui.jsx`.
Layout reference only: `docs/design/stitch/web*.html` (old colours and fonts).

## Use
    import { Button, Banner, Badge, CallButton, Check } from '../../components/ui.jsx';
    import { House } from '@phosphor-icons/react';

    <Button variant="primary">Continue</Button>
    <Banner tone="warning">Calls appear in your phone history.</Banner>
    <Badge tone="verified">Verified 1 Dec 2026</Badge>
    <CallButton phone="991" label="Call" emergency />

Layout classes: `stack`, `row`, `two-col`, `narrow`, `card`, `small`, `muted`.

## Rules
- Colours, fonts, radii and shadows only through tokens.
- Headings use `--font-display`, body uses `--font-body`, numbers, PIN and USSD use `--font-mono`.
- Emergency numbers use `--emergency-container` with `--on-emergency-container`. Red is for nothing else.
- `--sage` is decoration only: it is too light for text. Control borders use `--outline`.
- Fonts are bundled with `@fontsource`. Never load fonts or images from other websites.
- Phosphor icons only, always with a text label.
- All text goes through `t()` and the locale files.
- Do not paste Stitch HTML into the app, and do not copy facts from it. Facts come only from `data/`.

## Where this app differs from the Tilla spec
- The public side is one page (Explore Recipes). Tilla Home, Preferences and Kitchen Tips are not built.
- Recipe text is English only until translations are reviewed.
- The icon is a placeholder leafy cloche. Final Tilla logos and `components/*.html` sticker sheets are not in the repo yet.
- Smallest text stays at 14px (spec allows 11px), and buttons stay at least 48px tall.
- Control borders are darker than the spec's `outline`, for contrast.
