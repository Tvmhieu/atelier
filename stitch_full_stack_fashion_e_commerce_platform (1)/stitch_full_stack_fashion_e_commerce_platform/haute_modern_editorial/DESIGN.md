---
name: Haute Modern Editorial
colors:
  surface: '#fdf8f8'
  surface-dim: '#ddd9d8'
  surface-bright: '#fdf8f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3f2'
  surface-container: '#f1edec'
  surface-container-high: '#ebe7e6'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1c1b1b'
  on-surface-variant: '#444748'
  inverse-surface: '#313030'
  inverse-on-surface: '#f4f0ef'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1c1b1b'
  on-primary-container: '#858383'
  inverse-primary: '#c8c6c5'
  secondary: '#725b38'
  on-secondary: '#ffffff'
  secondary-container: '#fedeb2'
  on-secondary-container: '#78603e'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#1d1b1a'
  on-tertiary-container: '#868381'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474646'
  secondary-fixed: '#fedeb2'
  secondary-fixed-dim: '#e0c298'
  on-secondary-fixed: '#281800'
  on-secondary-fixed-variant: '#584323'
  tertiary-fixed: '#e6e1df'
  tertiary-fixed-dim: '#cac6c3'
  on-tertiary-fixed: '#1d1b1a'
  on-tertiary-fixed-variant: '#484645'
  background: '#fdf8f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
typography:
  display-hero:
    fontFamily: Montserrat
    fontSize: 64px
    fontWeight: '400'
    lineHeight: 72px
    letterSpacing: -0.02em
  display-hero-mobile:
    fontFamily: Montserrat
    fontSize: 36px
    fontWeight: '400'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Montserrat
    fontSize: 40px
    fontWeight: '500'
    lineHeight: 48px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Montserrat
    fontSize: 28px
    fontWeight: '500'
    lineHeight: 36px
    letterSpacing: 0em
  headline-md:
    fontFamily: Montserrat
    fontSize: 26px
    fontWeight: '500'
    lineHeight: 34px
    letterSpacing: 0em
  headline-sm:
    fontFamily: Montserrat
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.01em
  body-lg:
    fontFamily: Montserrat
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 26px
    letterSpacing: 0.005em
  body-md:
    fontFamily: Montserrat
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 22px
    letterSpacing: 0.01em
  body-sm:
    fontFamily: Montserrat
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.015em
  label-caps:
    fontFamily: Montserrat
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.12em
  label-numeric:
    fontFamily: Montserrat
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
spacing:
  gutter: 1.5rem
  gutter-mobile: 0.75rem
  margin: 3rem
  margin-mobile: 1.25rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2.5rem
---

## Brand & Style

This design system embodies the disciplined elegance of an upscale atelier and modern editorial curation. Designed for high-end fashion and lifestyle commerce, the aesthetic balances generous white space, rigorous proportional rhythm, and razor-sharp architectural clarity.

### Target Persona & Emotional Response
The interface caters to discerning luxury buyers, collectors, and high-fashion enthusiasts who demand an experience akin to perusing a physical art book or private showroom. Interactions must feel silent, deliberate, and respectful—eschewing aggressive retail urgency in favor of architectural composure, tactility, and understated prestige.

### Aesthetic Methodology
The visual language operates at the intersection of **Contemporary Minimalist Luxury** and **High-Fashion Editorial Typography**. Surfaces rely on warm off-white canvases, whisper-thin linear hairpins, and rich jet-black solids. Accentuation is executed through gilded champagne brass tones, creating contrast without visual noise. Form follows curation: typography commands authority while layout elements step back to showcase garment textures, silhouetted tailoring, and atelier craftsmanship.

## Colors

The palette is rooted in tonal warmth and high-contrast neutrality, avoiding cold digital blues or stark sterile whites.

### Primary & Functional Roles
- **Base Canvas (`#FBFBF9` / `#F4F4F0`):** Cream ivory and tactile stone backdrops eliminate screen fatigue and mirror fine heavyweight paper stock.
- **Deep Obsidian (`#111111` / `#18181B`):** Primary tone for high-authority typography, structural framing, and primary interactive buttons.
- **Champagne Brass & Vintage Gold (`#C5A880` / `#8A6D3B`):** Reserved for delicate editorial flourishes, active selection states, price tier distinctions, and artisanal accents.
- **Hairline Border Neutral (`#E4E4E7`):** Subtle dividers and geometric boundaries that maintain composition without imposing weight.
- **Accent Slate (`#0F172A`):** Deep indigo-tinted charcoal for administrative toolbars and contrast utilities.

### Administrative & Dark Surfaces
The admin back-office leverages `#111111` as canvas base with `#18181B` card containers and `#27272A` borders, delivering contrast, reduced glare during high-density operations, and clear status hierarchies.

## Typography

The type system relies entirely on the clean, geometric versatility of **Montserrat**, providing a modern, structured aesthetic across all viewports.

- **Display, Headlines & Body (`Montserrat`):** Delivers clean architectural authority, strong readability, and a contemporary look. Used across all editorial titles, collection hero sections, category headings, and functional body copy.
- **All-Caps Tracking (`label-caps`):** Used strictly for metadata tags, luxury breadcrumbs, category titles, and table headers. Spacing is set wide (`0.12em`) to mirror luxury catalog prints.

## Layout & Spacing

Layouts adhere to an architectural 12-column grid system calibrated around expansive breathing room and deliberate asymmetrical balance.

### Grid Anatomy & Breakpoints
- **Desktop (≥ 1280px):** 12 columns with `margin: 3rem` (expanding to `max-w-7xl` or dynamic full-bleed with `5rem` padded viewports) and `gutter: 1.5rem`.
- **Tablet (768px – 1279px):** 8 columns with `margin: 2rem` and `gutter: 1rem`.
- **Mobile (< 768px):** 4 columns with `margin-mobile: 1.25rem` and `gutter-mobile: 0.75rem`.

### Spatial Hierarchy
- **Editorial Asymmetry:** Hero lookbook layouts alternate between staggered offset 7-column editorial images and 5-column quiet text blocks.
- **Product Listing Grid:** Desktop defaults to 3-column or 4-column cards with tall 4:5 or 3:4 portrait ratios. Mobile transitions to a clean 2-column or full-width swipeable carousel.
- **Rhythm Principle:** Internal module padding adheres to the `space-*` scale, while outer page sections leverage macro increments (`5rem` to `8rem`) to preserve white-glove spatial exclusivity.

## Elevation & Depth

This design system departs from heavy, artificial drop shadows, relying instead on structural boundaries, ambient luminance, and tonal layering.

### Surface Elevation Strategy
- **Base Level (Canvas):** `#FBFBF9` surface acting as natural linen backing.
- **Elevated Interactive Surfaces (Cards & Drawers):** Clean white (`#FFFFFF`) or pale parchment `#F4F4F0` separated by a 1px hairline border (`#E4E4E7`).
- **Ambient Shadow (Luxury Depth):** Where floating cards or quick-view modals demand physical separation, use an ultra-diffused, long-throw shadow with warm neutral tinting:  
  `box-shadow: 0 16px 40px -12px rgba(17, 17, 17, 0.05), 0 2px 6px 0 rgba(17, 17, 17, 0.02);`
- **Faceted Drawer & Sticky Navigation Backdrop:** 80% opacity `#FBFBF9` with `backdrop-filter: blur(12px)` and a bottom border `1px solid #E4E4E7` to establish crisp floating layers.

## Shapes

The geometric architecture is uncompromisingly **sharp (0px roundedness)**, honoring the heritage of bespoke couture boxes, invitation cards, and fine architectural joinery.

### Implementation Guidelines
- **Containers, Cards & Dialogs:** Unrounded corners (`border-radius: 0px`). Form definition is established purely through 1px border lines and tonal field changes.
- **Buttons, Badges & Form Elements:** Crisp rectilinearity. The strict right angles signal permanence, editorial curation, and uncompromising precision.
- **Avatars & Image Frames:** Strict rectangular crops (1:1 for profile/materials, 3:4 or 4:5 for garment photography).

## Components

### Buttons
- **Primary:** Background `#111111`, foreground `#FBFBF9`, 0px radius, full uppercase `label-caps` type, padded with `1rem 2rem`. On hover: transition to `#C5A880` background with dark text, subtle 200ms ease.
- **Secondary (Outline):** Background transparent, border `1px solid #111111`, foreground `#111111`. Hover fills to `#111111` with white text.
- **Ghost/Artisanal Link:** Borderless, uppercase, with an animated hairline underline expanding from 0% to 100% width on hover.

### Product Cards
- **Structure:** Frameless or framed with `#E4E4E7`. Aspect ratio strictly fixed to 4:5.
- **Interaction:** Smooth zoom on imagery (scale 1.03 over 600ms bezier). Secondary image reveal on hover. 
- **Metadata Display:** Brand name in `label-caps` (`#8A6D3B`), item name in `body-md` (`#111111`), and price in `label-numeric`.
- **Badges:** Placed top-left with absolute precision (`0.75rem` offset).
  - *New Arrival / Collection:* Background `#111111`, text `#FBFBF9`, padding `4px 8px`, `label-caps`.
  - *Sold Out / Archive:* Border `1px solid #18181B`, background transparent, text `#71717A`, padding `3px 7px`, `label-caps`.
  - *Sale / Archive Release:* Background `#C5A880`, text `#111111`, padding `4px 8px`, `label-caps`.

### Faceted Search & Filtering
- **Sidebar & Sheet:** Clean grid lines separating filter groups (Size, Material, Tone, Price).
- **Collapsible Accordions:** Hairline bottom border, minimal `+` / `−` glyphs.
- **Active Filters:** Pill-less rectangular tags with subtle `#F4F4F0` background, a 1px `#E4E4E7` outline, and a cross (`×`) icon.
- **Color Swatches:** 20px squares (not circles) with 1px border separation and a 2px offset border upon active selection.

### Form Inputs & Checkboxes
- **Input Fields:** Flat off-white canvas with bottom border only (`1px solid #E4E4E7`) or clean enclosed rectangular box. Focus state transitions the border to `#111111` without thick outlines.
- **Checkboxes & Radios:** Square geometry (`16px × 16px`), sharp edges, `1px solid #18181B`. Checked state renders an interior `#111111` solid fill with a 3px inset margin.

### Admin Dashboard Surfaces
- **Header & Metric Cards:** High-density minimal containers. Metrics feature large numbers set in `Montserrat` semi-bold paired with micro gold change indicators.
- **Data Tables:** Dense horizontal gridlines (`#E4E4E7` in light, `#27272A` in dark), alternating row hover (`#F4F4F0` / `#1F1F23`), and right-aligned numeric data.