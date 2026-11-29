---
name: Warm Transit Mobility
colors:
  surface: '#faf8ff'
  surface-dim: '#d6d9ef'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f2ff'
  surface-container: '#ebedff'
  surface-container-high: '#e4e7fe'
  surface-container-highest: '#dee1f8'
  on-surface: '#171b2b'
  on-surface-variant: '#594139'
  inverse-surface: '#2c3041'
  inverse-on-surface: '#eff0ff'
  outline: '#8d7168'
  outline-variant: '#e1bfb5'
  surface-tint: '#ab3500'
  primary: '#ab3500'
  on-primary: '#ffffff'
  primary-container: '#ff6b35'
  on-primary-container: '#5f1900'
  inverse-primary: '#ffb59d'
  secondary: '#006b5f'
  on-secondary: '#ffffff'
  secondary-container: '#76f4e0'
  on-secondary-container: '#006f63'
  tertiary: '#845400'
  on-tertiary: '#ffffff'
  tertiary-container: '#d08b20'
  on-tertiary-container: '#472b00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbd0'
  primary-fixed-dim: '#ffb59d'
  on-primary-fixed: '#390c00'
  on-primary-fixed-variant: '#832600'
  secondary-fixed: '#79f7e3'
  secondary-fixed-dim: '#59dbc7'
  on-secondary-fixed: '#00201c'
  on-secondary-fixed-variant: '#005047'
  tertiary-fixed: '#ffddb6'
  tertiary-fixed-dim: '#ffb95a'
  on-tertiary-fixed: '#2a1800'
  on-tertiary-fixed-variant: '#643f00'
  background: '#faf8ff'
  on-background: '#171b2b'
  surface-variant: '#dee1f8'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 40px
    fontWeight: '800'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
    letterSpacing: -0.015em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 22px
    fontWeight: '700'
    lineHeight: 30px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 22px
  body-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '700'
    lineHeight: 18px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.03em
  label-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 14px
    letterSpacing: 0.04em
  metric-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 36px
    letterSpacing: -0.02em
  metric-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '800'
    lineHeight: 28px
    letterSpacing: -0.01em
rounded:
  sm: 0.5rem
  DEFAULT: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-2xs: 0.25rem
  space-xs: 0.5rem
  space-sm: 0.75rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
  space-2xl: 2.5rem
---

## Brand & Style

This design system embodies an energetic, friendly, and reassuring transit and urban mobility experience. Designed for daily commuters, travelers, and city navigators, it transforms the stress of navigation into an effortless, tactile journey. 

The aesthetic is Modern Tactile Minimalism with playful, high-contrast focal points:
- **Warm, human energy:** Anchored by saturated sunrise oranges and warm corals, bringing optimism, wakefulness, and clarity to daily transit routines.
- **Floating spatial architecture:** Clean white modular cards with generous radii float effortlessly above soft contextual backgrounds and interactive maps.
- **Micro-tactility:** Buttons and pill indicators feature subtle depth, soft warm glows, and clear elevation boundaries that simulate tangible physical controls.
- **Clarity under motion:** High-contrast text hierarchies, distinct route badges, and dual-color status tags make glanceable decisions instantaneous on the move.

## Colors

The color palette centers on radiant warm tones paired with precise, high-legibility neutrals and contrasting transit accents:

- **Primary (`#FF6B35` / Warm Coral Orange):** The primary engine of the interface. Applied to major call-to-actions, journey progress lines, active tab highlights, and branded hero headers. A slightly lighter tint (`#FF8A3D`) is reserved for subtle gradients and soft directional glows.
- **Secondary (`#00A896` / Vibrant Emerald Teal):** Acts as the functional counterpart to the warm coral. Denotes positive confirmations, live bus tracking points, departure readiness, and safety statuses.
- **Tertiary (`#FFB347` / Sunbeam Gold):** Used for transit ribbon alerts, minor warnings, amenity badges (such as AC/Wi-Fi), and auxiliary route chips.
- **Neutral Palette:** 
  - **Base Canvas:** `#F8F9FA` gives cards a clean backdrop, while maps utilize a desaturated silver-tinted wash (`#F0F2F5`).
  - **Surfaces:** Pure `#FFFFFF` for floating transit cards, sheets, and input clusters.
  - **Typography:** `#2D3142` (Deep Charcoal Blue) provides gentle contrast without harsh black edges; secondary text is tuned to `#8D99AE` for metadata, times, and timestamps.

## Typography

The typography leverages **Plus Jakarta Sans** across all hierarchies to ensure geometric warmth, rounded terminals, and supreme digital legibility:

- **Metrics & Arrival Times (`metric-lg`, `metric-md`):** High-weight anchors designed for instant scanning (e.g., "10 min", "15 km"). The heavy weights (800) pair directly with subtle adjacent units and metadata.
- **Headings & Wayfinding:** Sized generously with tight tracking to evoke friendly authority. Hero screen headers utilize uppercase stylistic flourishes for brand marks ("MYBUS") while retaining natural title case for guidance ("Track your bus").
- **Labels & Micro-tags:** Designed with slightly loose tracking and uppercase rendering for badges, route nodes, and feature indicators (e.g., "AC", "GO", "FROM").

## Layout & Spacing

The layout is built around mobile-first commute workflows that balance full-bleed geospatial context with docked bottom-sheet interaction zones:

- **Spatial Division:** A vertical dual-zone architecture where the upper viewport hosts interactive visual maps or high-chroma orange status zones, and the lower viewport presents stacked, card-based trip details.
- **Canvas Margins:** Mobile viewports retain a standard `1rem` margin on floating search panels, letting the background atmosphere peek through. Desktop and tablet containers center content in a max-width mobile viewport envelope (420px–480px) or side-by-side split pane.
- **Card Padding & Gutters:** Internal card pads strictly maintain `space-lg` (1.5rem) on primary cards, downscaling to `space-md` (1rem) for sub-cards and list cells. Vertical separation between stacked route cards relies on `space-md` to preserve visual isolation.

## Elevation & Depth

Visual hierarchy uses warm, diffuse ambient drop shadows rather than heavy borders or layered dark gray tints:

- **Level 1 (Subtle In-Card Nesting):** Recessed form elements, origin/destination inputs, and search containers use low-contrast surface differentiation (`#F9FAFB`) with no shadow, bounded only by a soft border (`1px solid rgba(0, 0, 0, 0.04)`).
- **Level 2 (Floating Action Cards & Panels):** Primary route cards and search panels cast a soft, widely diffused ambient shadow: `0 12px 32px -4px rgba(255, 107, 53, 0.08), 0 4px 16px -2px rgba(45, 49, 66, 0.06)`. This subtle dual-tint shadow anchors elements while making them appear weightless.
- **Level 3 (Modal Bottom Sheets & Floating Center Buttons):** Pinned commute navigation sheets and circular center action buttons (like the floating bus tab) utilize deeper displacement: `0 20px 40px -6px rgba(45, 49, 66, 0.12), 0 8px 20px -2px rgba(255, 107, 53, 0.16)`.
- **Level 4 (Interactive Accents & Route Indicators):** Live transit vehicle pins and active pulses feature soft radial color glows directly tinted to their status (e.g., `#00A896` glow for on-time vehicle markers).

## Shapes

The design system employs an ultra-rounded, soft-geometry shape model (Level 3 Pill-Shaped):

- **Bottom Sheets & Root Containers:** Prominent sheet headers and floating card top edges utilize an expansive `24px` to `32px` corner radius, creating a comfortable, friendly enclosure.
- **Cards & Floating Modules:** Standard route cards, transit summary boxes, and search overlays feature `20px` to `24px` roundedness.
- **Interactive Controls & Buttons:** Action triggers, confirmation chips, and primary buttons are fully pill-shaped (`9999px` border radius) or squircle-curved (`16px`).
- **Route Node Dots & Connectors:** Origin and destination markers are styled as concentric circular nodes (green hollow ring for origin, blue/coral solid fill for arrival) connected via dashed or rounded continuous vertical tracks.
- **Badges & Ribbons:** Amenity flags (such as the AC tag) use ribbon cutouts or soft-curved tabs (`rounded-b-md`) anchored cleanly along container perimeters.

## Components

### Buttons & Interactive Controls
- **Primary CTA ("BUY TICKET", "GO"):** Pill or high-radius squircle (`14px–18px`) saturated in `#FF6B35` gradient to `#FF8A3D`. White bold label accompanied by clean monochromatic inline pictograms (bus, arrow, ticket). Pressed state incorporates subtle scale compression (0.97).
- **Secondary / Action Triggers ("CALL DRIVER", "SHARE"):** Clean white pill with an orange outline (`1.5px solid #FF6B35`) or soft-tinted background (`rgba(255, 107, 53, 0.08)`), featuring bold orange iconography.
- **Floating Navigation Bar:** Docked pill bar at screen base featuring floating circular icon pods, center bus icon elevated with an orange gradient background and halo drop shadow.

### Input Fields & Search Bars
- **Journey Origin/Destination Bar:** Unified white card container split into two stacked horizontal rows. Left-aligned origin and destination indicators (green ring connected by a vertical dotted guide to a teal/blue filled circle). Clean placeholder styling with a right-aligned swap button.
- **Quick Pickers ("Depart at: Now"):** Pill container inset with calendar/clock icon and subtle gray border, triggering popover scheduling dialogs.

### Route & Transit Cards
- **Commute Route Card:** High-radii white card. The upper deck highlights arrival countdowns (`metric-lg` "10 min") alongside travel duration and micro-icons (bus, walking distance). The right side anchors the amenity ribbon (e.g., orange notched flag for AC).
- **Stop Sequence Visualization:** Compact vertical stepped timeline with station names in bold neutral (`#2D3142`), timestamps underneath in neutral secondary (`#8D99AE`), and clear transit route line guides.

### Chips, Tags & Status Badges
- **Status Ribbons:** Top-right anchored flags with bottom inverted-notch geometry for fast recognition of special bus amenities (Air Conditioned, Express, Electric).
- **Confirmation Chips:** Rounded pills with emerald green background (`#E6F6F4`), green icon, and dark teal typography (`#00A896`) for on-time departures or verified booking status.
- **Vehicle Live Tracking Pins:** Circular white marker with an orange or teal bus icon, surrounded by an animated radial pulse displaying real-time transit telemetry along the map track.