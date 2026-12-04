# Design system: how to use it

Tokens: `frontend/src/app/tokens.css`. Classes: `app/styles.css`. Components: `components/ui.jsx`.
Reference screens: `docs/design/stitch/web*.html` (open in a browser while online).

## Use
    import { Button, Banner, Badge, CallButton, Check } from '../../components/ui.jsx';
    import { House } from '@phosphor-icons/react';

    <Button variant="primary">Continue</Button>
    <Banner tone="warning">Calls appear in your phone history.</Banner>
    <Badge tone="verified">Verified 1 Dec 2026</Badge>
    <CallButton phone="991" label="Call" emergency />

Layout classes: `stack`, `row`, `two-col`, `narrow`, `card`, `small`, `muted`.

## Rules
- Colours only through tokens. Red is only for danger and emergency numbers.
- Phosphor icons only, always with a text label.
- All text goes through `t()` and the locale files.
- **Do not paste Stitch HTML into the app.** It loads Tailwind, fonts and icons from other
  websites, which breaks offline use and our no-third-party rule. Copy the layout, not the code.
- Do not copy facts from Stitch screens (helpline names, hours, languages). It made them up.
  Facts come only from `data/`.
