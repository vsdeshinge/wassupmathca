# Wassup Matcha V17 — full-screen Menu section transitions

- Added Menu-specific scroll entry snapping: a wheel movement while Menu starts entering the screen aligns the showcase to the viewport.
- Left/right wheel zones move directly to the previous or next section; center wheel continues infinite card navigation.
- Integrated section navigation with the existing Lenis instance rather than running conflicting smooth-scroll systems.
- Changed the Menu stage to responsive 100dvh without the V16 fixed minimum heights that made the preceding Rewards section show at the same time.
- Added mobile scroll alignment on entry; center swipe remains available and swiping outside still scrolls the page.
- Preserved all V16 layout, card media, sounds, links and other website components.
- Respect reduced-motion preferences when snapping.

## Limitations
Full Next.js browser integration testing requires project dependency installation and a local browser.
