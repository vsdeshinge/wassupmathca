# Wassup Matcha V14 — Interactive Menu Stack

## Design
- Replaced the previous two-column drink list / sticky image with an editorial layered-card menu.
- Main card remains centered, with preceding cards visible above and upcoming cards visible below (including on first/last positions).
- WASSUP on the left and MATCHA on the right, in the existing brand display font.
- Full-bleed existing menu photography, square/straight corners and no radius.
- Category/name at the bottom-left and a Lucide arrow at the bottom-right.

## Interaction
- Wheel scroll on the card-stage changes the active card; page scrolling is released at the first and last card.
- Mouse drag, touch swipe, keyboard arrows and explicit previous/next buttons supported.
- Muted by default; toggleable low-volume synthesized scroll tick (Web Audio API, no extra file or external request).
- Clicking the active card or arrow opens its corresponding inline item story within the SAME homepage (no separate route required). Back-to-cards and visit links included.
- Reduced-motion support and accessible controls.

## Scope / notes
- Existing menu media URLs and names are preserved. These are still temporary Pexels reference images from earlier versions.
- Existing hero, gallery, cursor, liquid-glass navigation, rewards, blog, newsletter, location and footer remain unchanged.
- Full npm build may require installing dependencies (`npm ci`) in an environment with package registry access.
