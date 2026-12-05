---
name: "Tilla Botanical Cookbook"
description: "A warm, welcoming botanical kitchen and lifestyle design system shared seamlessly across Tilla's public recipe experience and discreet protected support platform."
---

## Overview

Tilla is designed to feel like a peaceful kitchen, a botanical cookbook, and a thoughtfully curated lifestyle magazine. Its visual identity relies on warm cream and soft beige surfaces, muted sage and deep olive greens, delicate low-opacity botanical leaf illustrations, and approachable editorial typography.

Both the public recipe experience and the protected support experience share this exact visual language. There are no abrupt visual shifts, harsh emergency-dashboard reds, or clinical institutional layouts—ensuring complete discretion, calm, and dignity for every visitor.

## Colors

The palette is anchored in warm natural tones and botanical greens. Bright pure white (`#FFFFFF`), neon hues, harsh contrasts, and saturated gradients are strictly avoided. Cards sit on warm off-white (`#FDFBF6`) with subtle warm shadows over a cream (`#FAF3E7`) canvas.

- **Surface & Secondary Surface:** Warm cream (`#FAF3E7`) and soft beige (`#F1E6D2`) create an inviting, paper-like foundation.
- **Deep Olive (`primary`):** `#344B2C` anchors primary actions, headings, and high-contrast buttons with crisp `#FFFFFF` text.
- **Muted Sage (`sage-green`):** `#82966B` provides soft botanical accents, category highlights, and organic leaf motifs, paired with deep forest text (`#102002`).
- **Pale Botanical (`pale-botanical`):** `#DCE4C8` highlights active tags, gentle callouts, and soft icon containers.
- **Warm Charcoal (`on-surface`):** `#35362C` keeps body copy warm and readable without the harshness of pure black.

```yaml
colors:
  primary: "#344B2C"
  on-primary: "#FFFFFF"
  sage-green: "#82966B"
  on-sage-green: "#102002"
  pale-botanical: "#DCE4C8"
  on-pale-botanical: "#102002"
  surface: "#FAF3E7"
  on-surface: "#35362C"
  surface-secondary: "#F1E6D2"
  on-surface-secondary: "#35362C"
  surface-card: "#FDFBF6"
  on-surface-card: "#35362C"
  on-surface-muted: "#5C6055"
  outline: "#C5C8BB"
  outline-warm: "#D8CEBC"
  primary-soft: "#E2F8C6"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
```

## Typography

Tilla pairs **Playfair** (an expressive, warm editorial serif) for major headings and cookbook titles with **Poppins** (a clean, open geometric sans-serif) for body text, navigation, and interface controls. **Spline Sans Mono** is reserved for tabular numbers, prep times, PIN entry, and USSD codes.

Line heights are generous (1.5+ for body copy) to maintain an unhurried, readable pace across English, Amharic (`አማርኛ`), Afaan Oromoo, and Tigrinya (`ትግርኛ`) scripts.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Playfair"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 36px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Playfair"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: 0px
  title-md:
    fontFamily: "Poppins"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Poppins"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Poppins"
    fontSize: 15px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Poppins"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Poppins"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Tilla uses a responsive **Max-Width Editorial Grid** (`max-w-6xl`, 1152px–1200px) on desktop and a comfortable single-column **Fluid Grid** on mobile devices, with generous breathing room and large touch targets (minimum `44px` height on interactive buttons and cards).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 56px
  page-margin: 24px
```

## Elevation & Depth

Depth is conveyed through **soft tonal layering** (`surface` `#FAF3E7` → `surface-secondary` `#F1E6D2` → `surface-card` `#FDFBF6`) paired with **gentle warm ambient shadows** (`0 8px 24px -6px rgba(53, 54, 44, 0.08)`) and subtle `1px` warm borders (`outline-warm`). Delicate low-opacity botanical leaf SVGs (`opacity: 0.12` to `0.22`) sit in section corners and page edges behind content (`pointer-events: none`, `z-index: 0`), creating organic depth without obscuring text.

## Shapes

Every interactive element, card, and container uses soft, welcoming rounded corners—never sharp 90-degree corporate boxes.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 16px
  lg: 20px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are smooth, unhurried, and restrained. Interactive states respond gently without jarring bounces or distracting loops.

```yaml
motion:
  state-change:
    duration: 180ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, calm, respectful, and unhurried. In the public recipe experience, copy reads like a friendly home cook sharing favorite dishes ("Good food, good mood.", "Simmer gently until fragrant"). In the protected experience, copy is non-judgmental, clear, and empowering ("Take your time.", "You are in control of what you share.", "You can skip this step.").
- **Capitalisation:** Sentence case for headings, buttons, and form labels; title case for recipe names and service titles.
- **Button and action labels:** Action-oriented and transparent—never use misleading consent labels or hide the consequence of sensitive actions from the intended user.
- **Do's and Don'ts:**
  - **Do** keep the botanical cream, sage, and olive palette consistent across both public and protected experiences.
  - **Do** include delicate botanical leaf illustrations in page corners and section edges.
  - **Don't** use bright `#FFFFFF` page backgrounds, neon colors, glassmorphism blurs, or institutional crisis-dashboard aesthetics.
  - **Don't** expose GBV, abuse, violence, legal, or emergency terminology anywhere on the public decoy screens.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

## Decoy vs. Protected Experience Distinctions

- **Logo 1 — Leafy Cloche (`uploads/final-decoy-dbe377.png`, no text):** Used exclusively across the public decoy recipe website (`TillaHome`, `ExploreRecipes`, `Preferences`).
- **Logo 2 — Tilla Wordmark (`uploads/final-protected-4b16ff.png`, with "Tilla" text):** Used exclusively on the PIN transition and all protected-space screens (`PinEntry`, `ProtectedHome`, `SupportDirectory`, `ProtectedSafetyTriage`, `PreparedSummary`, `TrustedContactJourney`, `SafetySettings`, `ProtectedProfileData`).
- **Always-Visible Quick Exit:** Every protected-space screen places **Quick Exit** (`bg-primary text-on-primary`, `logout` icon) in the top-right header alongside **Lock**, returning immediately to the decoy recipe homepage.
- **Alerts & Safeguard States:** Urgent emergency references (`991`, `7711`) use `error-container` (`#FFDAD6`) with `on-error-container` (`#410002`); false-alarm cancellations and Duress PIN outcomes present calm, neutral confirmation cards without alarming red banners.

