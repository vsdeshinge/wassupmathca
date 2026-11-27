# V19 validation

Verified 27 November 2026.

## Build and code checks

- `npm ci` successfully installed the original lockfile before changes.
- The compatible Next.js / eslint-config-next 16.4.6 patch update completed and produced the delivered lockfile.
- `npm run build` completed successfully, including the full TypeScript check and generation of the site's static routes.
- Targeted ESLint checks on the changed components reported no errors. The existing raw-image optimization advisory remains for external Menu reference images.
- `npm audit --omit=dev` reported zero known production dependency vulnerabilities at verification time.

## Browser interaction checks

The production build was exercised in headless Chromium. Mobile checks used native browser touch events through the browser protocol, so they tested gesture handling and CSS touch-action rather than only dispatching synthetic JavaScript pointer events.

| Check | Result |
|---|---|
| 390px hero: three right actions, separate location and hours | Passed |
| native 80px swipe advances one centred card without page navigation | Passed |
| consecutive upward swipe then downward swipe each advances/reverses once | Passed |
| small accidental drag settles back without story navigation | Passed |
| mobile Menu keeps free space and removes Previous/Next overlays | Passed |
| native bottom-space swipe exits downward and stays out | Passed |
| native top-space swipe exits upward and stays out | Passed |
| native side-space swipe scrolls the document | Passed |
| tap after swiping opens the active drink story | Passed |
| responsive touch layout 320x700 | Passed |
| responsive touch layout 360x800 | Passed |
| responsive touch layout 767x850 | Passed |
| responsive touch layout 768x1024 | Passed |
| responsive touch layout 844x390 | Passed |
| desktop Gallery: larger portrait frames on stationary hover | Passed |
| desktop Gallery remains bounded after resize to 1366x768 | Passed |
| desktop native cursor SVG keeps half-size dimensions | Passed |
| desktop small wheel snaps to Menu; centre wheel only changes cards | Passed |
| desktop outer wheel leaves Menu for the next section | Passed |
| keyboard arrows focus the stage; Enter opens the current card | Passed |
| no uncaught browser errors | Passed |

Phone / touch viewports included 320 × 700, 360 × 800, 390 × 844, 767 × 850, 768 × 1024 and 844 × 390. Desktop Gallery and Menu checks included 1440 × 900 and 1366 × 768.

The 390px phone check measured a fully centred card after an 80px upward swipe, with no document scroll. Swiping the surrounding bottom and top space moved the page approximately 228px forward and 210px backward, and the Menu did not snap back after waiting. Consecutive card swipes, reverse swipes, accidental short drags and story taps passed.

## Scope and limits

- These are browser-emulation checks, not tests on a physical Android phone or iPhone. Safari was not exercised.
- The original third-party Pexels image/video URLs were retained. External media requests were restricted in the verification environment, so geometry, loading fallback structure and interactions were checked, but third-party image/video availability and playback could not be confirmed here.
- The local hero video and the cursor assets were available during the checks. Audio hardware output was not audibly evaluated. Browser click/tap activation can still be required before scrolling sounds play.
- Newsletter submission, external social links, map service availability and production hosting configuration were outside this UI update.
- Source and media outside the approved areas were retained; see V19_CHANGES.md for the small Coffee Favourites ordering adjustment and dependency patch.
