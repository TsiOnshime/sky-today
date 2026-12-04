---
name: "Sky Today (Desktop Web) — Design System"
description: "A calm, high-contrast, public-service desktop website design system for Sky Today, a discreet help finder for women in Ethiopia disguised as a weather website."
---

## Overview

Sky Today (Desktop Web) is a discreet help finder for women in Ethiopia facing violence, disguised as a plain, everyday weather website. Users may be frightened, rushed, watched, or low-literacy, using an old shared laptop (`1440x900` and `1280x720`, responsive down to `360px`).

The feeling is calm, plain, trustworthy, and adult — like a well-made public service website designed by a careful human team. It is not a startup landing page, wellness brand, or admin dashboard. There are no bottom tabs and no phone frames.

**Mandatory Do's and Don'ts:**
- **Do** use Phosphor Icons only (`Regular` weight by default; `Fill` weight only for selected states), always paired with a text label.
- **Do** keep all text at least `14px`, left-aligned, in sentence case, with lines under `70` characters and room for Amharic and Afaan Oromoo text `40%` longer than English.
- **Do** maintain a `3px` visible focus ring on all interactive elements, full keyboard navigation, and buttons at least `48px` tall.
- **Do not** use gradients, purple, neon, glass effects, blobs, 3D art, stock photos, illustrations of people, sparkle or robot icons, emoji, hero sections, marketing slogans, rows of three feature cards, cards inside cards, fake statistics, or victim imagery.
- **Do not** use Emergency red (`#A8261D`) for anything other than danger and emergency numbers.

## Colors

Every color meets WCAG 2.1 AA contrast. Meaning is never communicated by color alone; every status or action pairs color with a Phosphor icon and a clear text label.

```yaml
colors:
  background: "#FAF7F2"
  surface: "#FFFFFF"
  surface-pressed: "#F2EDE4"
  on-surface: "#1C2321"
  on-surface-variant: "#4A5551"
  primary: "#17565C"
  primary-pressed: "#114146"
  on-primary: "#FFFFFF"
  emergency: "#A8261D"
  emergency-pressed: "#871E17"
  on-emergency: "#FFFFFF"
  warning: "#FCEFD2"
  on-warning: "#6B4300"
  verified: "#E3F0E7"
  on-verified: "#1D5C3A"
  info: "#EAF1F6"
  on-info: "#1C2321"
  outline: "#5F6965"
  outline-variant: "#E4DED3"
```

## Typography

Typography pairs **Noto Sans** and **Noto Sans Ethiopic**. Body copy is `18px` with `1.55` line height (`28px`), page titles are `32px` semibold, and the smallest text is `14px`. All text is left-aligned, sentence case, and bounded under `70` characters per line.

Icons: Phosphor Icons

```yaml
typography:
  title-lg:
    fontFamily: "Noto Sans"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.3px
  title-md:
    fontFamily: "Noto Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Noto Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Noto Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Noto Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Noto Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Built on a `12-column` grid with `1120px` maximum width and an `8px` spacing scale, responsive from `1440x900` and `1280x720` down to `360px`. Question pages use a single `640px` column. Directory and summary pages use two columns. Buttons are at least `48px` tall, with one main action per page visible without scrolling at `1280x720`.

```yaml
spacing:
  gutter-xs: 8px
  gutter-sm: 16px
  gutter-md: 24px
  gutter-lg: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Surfaces use crisp `1px` and `1.5px` borders (`#5F6965` for interactive controls, `#E4DED3` for dividers and non-interactive containers) instead of heavy shadows. Cards are never nested inside cards.

## Shapes

Corner radii are `10px` (`DEFAULT`) for buttons, inputs, option rows, and the safety bar; `14px` (`lg`) for service cards and warning banners; `6px` (`sm`) for verified badges; and `full` (`9999px`) only for circular radio indicators and toggle thumbs.

```yaml
rounded:
  sm: 6px
  DEFAULT: 10px
  lg: 14px
  full: 9999px
```

## Motion & Micro-interaction

State changes complete in `100ms` (`ease-out`), with `prefers-reduced-motion` respected. No decorative loops or layout animations.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, plain, trustworthy, adult. Public-service clarity without marketing slogans or exclamation marks.
- **Capitalisation:** Sentence case for all headings, buttons, labels, and badges.
- **Keyboard & accessibility:** Every interactive control is keyboard-focusable with a `3px` visible focus ring, and every icon has a visible text label.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Banner** → `@components/banner.html` — `banner-info`, `banner-with-action`, `banner-dismissible`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Checkbox** → `@components/checkbox.html` — `checkbox-standard`, `checkbox-group`
- **Radio** → `@components/radio.html` — `radio-standard`
- **Safety Bar** → `@components/safety-bar.html` — `safety-bar-default`
- **Toggle** → `@components/toggle.html` — `toggle-standard`, `toggle-label`, `toggle-description`
