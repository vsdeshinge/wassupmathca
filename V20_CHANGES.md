# Wassup Matcha V20 — 29 November 2026

## Menu (04-Menu)
- Replaced vertical cards with a compact 3D horizontal circular ring of all nine existing drinks.
- Perspective, a slight downward tilt, and angled side cards create a rolling coverflow effect.
- Scroll/trackpad rotates with momentum; input is continuous, then settles to the nearest card.
- Desktop drag and mobile horizontal swipe turn the ring; vertical mobile scrolling remains native.
- Hovering a card reveals a dark, subtle drink-details overlay, and the centre card opens the existing `/stories/[slug]` route. A side card click first focuses it.
- Kept sharp edges, existing imagery and item names; no extra menu heading or counters.
- Existing Menu-only snap and navbar hiding remain.

## Gallery (02-Gallery)
- Moved floating desktop media behind the text layer using explicitly ordered z-index values.
- Active text retains brand teal (#1a3d4a), inactive stories stay muted grey.
- Kept portrait 3:4 assets and left/right entry animations.

## Typography
- Reduced oversized headings in Rewards, Journal, Newsletter and Location and adjusted mobile navigation headings.
- Retained Wassup Matcha's custom brand fonts, brand colors and other sections.

## Validation
- TypeScript/TSX syntax transpilation passed for changed components.
- Full production build and browser interaction testing could not be completed in this environment: npm dependency installation timed out and required type packages are missing. Please run `npm ci && npm run build` and test the 3D Menu in a browser prior to deployment.
