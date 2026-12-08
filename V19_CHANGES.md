# Wassup Matcha V19

## Mobile hero

- Instagram, Menu and Discover now form a vertical, right-aligned column, in that order.
- Opening hours and Location have their own reserved space; the action links no longer overflow into Location.
- Touch targets are at least 44px high. The layout accounts for phone safe areas and short landscape screens.
- The existing desktop hero presentation is retained.

## Mobile Menu

- A deliberate vertical swipe on the main card advances exactly one drink and finishes with that card centred. A short accidental drag settles back.
- Consecutive swipes work without needing an extra gesture to complete the previous card movement.
- Only the main card captures the custom touch gesture. Clear space above, below and beside the stack scrolls the page naturally.
- Removed the large Previous Section / Next Section overlays and the mobile scroll listener that could pull visitors back into the showcase.
- The stack has real empty space around it and responsive card dimensions on phones, tablets and short screens.
- A swipe does not open a story; a subsequent deliberate tap does. Existing `/stories/[slug]` pages remain unchanged.
- Desktop centre-wheel card navigation, outer-wheel section navigation, full-screen presentation and menu-only navbar hiding are retained.
- Desktop section transitions use the existing Lenis instance, with completion and cancellation handling. Keyboard arrows keep focus on the showcase; Enter opens the current drink.
- The animation loop rests when the cards are idle. The existing short interaction sound remains, subject to normal browser audio activation.

### Repeated reference photographs

The source still contains reused editorial photos. Brown Butter Americano and Vanilla Matcha shared the same image across the infinite loop boundary. Brown Butter Americano now appears before Coco Loco within Coffee Favourites, so the loop ends with Coco Loco before returning to Vanilla Matcha. No product photo has been invented or replaced.

## Desktop cursor

- The existing capybara artwork renders at 27 x 41px, half the prior 54 x 82px dimensions.
- Self-contained SVG wrappers embed the original PNG bytes unchanged.
- Light/dark surface variants remain, and the click hotspot scales to 8,5.

## Gallery

- Preferred desktop widths are 440, 420, 360, 400, 300 and 320px across the six stories.
- Every frame remains a 3:4 portrait, with sharp corners and the original directional entrance / cursor-follow motion.
- Placement uses the incoming story's dimensions immediately, including on stationary hover.
- Frame size and placement adapt on resize and scroll. When only part of the Gallery is visible, the frame fits that visible area instead of covering adjacent sections.
- Existing photos, videos, text, story links and mobile tap-to-preview scenes remain.

## Build maintenance

The first production build reported advisories for the inherited Next.js 16.4.3 dependency. Next.js and eslint-config-next were updated to the compatible 16.4.6 patch; the lockfile was regenerated. The final production dependency audit reported no known vulnerabilities at the time of verification.

See `V19_VALIDATION.md` for the performed checks and their limits.
