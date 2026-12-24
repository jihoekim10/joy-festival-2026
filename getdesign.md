---
version: alpha
name: Nintendo.com (2001) Analysis
source: https://getdesign.md/nintendo-2001/design-md
description: >
  An analysis of Nintendo.com's 2001 design language — a brushed-periwinkle
  "console chrome" interface where every panel is a beveled metal plate,
  navigation glows amber over a halftone-dotted carbon bar, and bold outlined
  display type sits on circuit-board hero fields. A Y2K hardware aesthetic
  that treats the web page like the faceplate of a game system.

colors:
  primary: "#e60012"          # Nintendo Red — racetrack logo, alert
  signal: "#f68d1f"           # Signal Orange — forward cues, submit
  amber: "#ecab37"            # Amber — utility buttons, info-box tabs, badges
  nav-gold: "#e48600"         # Nav Gold — top-nav menu links
  canvas: "#7a8aba"           # Periwinkle metallic — primary interface body
  canvas-soft: "#9fbee7"      # Pale Sky — secondary-nav strip, light inset panels
  lavender: "#acace7"         # Pale Lavender — home hero field
  ice: "#c0d5e6"              # Pale Ice — news hero field
  periwinkle: "#8ba1d4"       # Light Periwinkle — raised mid panels
  chrome-indigo: "#3d4f97"    # Chrome Indigo — beveled borders, tab edges
  muted-indigo: "#60619c"     # Muted Indigo — inactive tabs, secondary chrome
  platinum: "#dedede"         # Platinum Gray — list-row / inset content surface
  surface: "#ffffff"          # White — content cards, list-row highlight
  carbon: "#21242e"           # Carbon Navy — nav bar, dark buttons, footer, ink
  hairline: "#5a5f8c"         # blended bevel divider
  ink: "#21242e"              # primary text on light
  ink-soft: "#3d4f97"         # secondary text / chrome labels
  on-primary: "#ffffff"       # text on dark/red/orange chrome
  systems-teal: "#206479"     # Systems hero circuit-board cyan
  games-red: "#a7282b"        # Games hero field
  error: "#e60012"

typography:
  nav-link:    { fontFamily: Arial, fontSize: 13px, fontWeight: 700, lineHeight: 1,   letterSpacing: 0.5px }
  ui-label:    { fontFamily: Arial, fontSize: 11px, fontWeight: 700, lineHeight: 1.1, letterSpacing: 0.5px }
  display:     { fontFamily: "Arial Black", fontSize: 44px, fontWeight: 900, lineHeight: 1,   letterSpacing: 0 }
  hero-tagline:{ fontFamily: Arial, fontSize: 15px, fontWeight: 700, lineHeight: 1.3, letterSpacing: 0 }
  body:        { fontFamily: Arial, fontSize: 12px, fontWeight: 400, lineHeight: 1.4, letterSpacing: 0 }
  link:        { fontFamily: Arial, fontSize: 12px, fontWeight: 700, lineHeight: 1.4, letterSpacing: 0 }
  micro:       { fontFamily: Arial, fontSize: 10px, fontWeight: 400, lineHeight: 1.3, letterSpacing: 0 }

rounded:
  none: 0px
  xs: 2px
  sm: 4px
  md: 6px
  lg: 10px
  full: 9999px

spacing:
  xxs: 2px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  xxl: 32px
  section: 48px

# Key principles (see full spec at source URL):
#  - Every region is a beveled plate: canvas body, brighter top edge, chrome-indigo shadow line beneath.
#  - Chamfered (45° cut) corners on largest panels; sharp edges default; roundness only on logo pill, radio dots, circle-arrow badges.
#  - Carbon-navy command layer (nav, right rail, footer) with halftone dot texture.
#  - Warmth is wayfinding signal ONLY: nav-gold nav words, amber utility/badges, signal forward/submit.
#  - Hero wordmarks: outlined + hard drop shadow over full-bleed photographic fields tinted per page.
#  - Uppercase Arial Bold + 0.5px tracking for ALL chrome labels.
#  - Dense modular grid; whitespace is engineered seam, not luxury.
#  - No soft blurred drop shadows; depth = hard bevels + pictorial photography.
