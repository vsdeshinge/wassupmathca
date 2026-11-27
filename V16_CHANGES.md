# V16 — Menu showcase refinement

- Main card increased to 700px wide × approximately 420px tall on desktop, with sharply squared corners and scaled smaller cards above **and below**.
- Menu is full-viewport, responsive, and has no headings, counters, instructional labels, sound controls, or extra footer CTA.
- Navbar fades/slides away only when the viewport center enters the Menu showcase, restoring outside it.
- The previous synthetic tick was too quiet and required a manual toggle; this version attempts to unlock Web Audio from user wheel/pointer/key interaction and plays a more audible short tick when the active card changes. Browser audio permissions still apply.
- Continuous requestAnimationFrame-driven momentum, no wheel-event lockout, trackpad speed preserved, and infinite card ordering.
- Wheel input is captured only inside the centered stage; scrolling at the sides moves the page.
- Cards still link to their existing dedicated `/stories/[slug]` pages.
- All other sections retained from V15.

## Testing
Test mouse and trackpad wheel, rapid scrolling, touch swipe, story navigation, sound after user interaction, navbar appearance at section boundaries, and mobile layout on a real browser.
