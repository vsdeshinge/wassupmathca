# Wassup Matcha V12 — Cursor and Gallery Refinements

## Custom capybara cursor
- Uses BOTH user-supplied mascot PNGs, cropped and resized to a visible 54×82 px native cursor.
- Dark backgrounds (hero/video, navbar, rewards, footer) use the light capybara; light backgrounds use the dark capybara.
- Automatically samples background colours in remaining sections; switching is triggered by pointer movement or scrolling.
- Input fields retain the familiar text caret; touch devices use their native interaction.
- Uses image URLs with a consistent native click hotspot (no cursor-follow latency).

## Gallery hover animation
- Gallery entries alternate left and right on desktop.
- Each item starts at 30% scale, visibly slides 260px from its assigned side, and zooms to full size over 680ms.
- Image entrance is independent of the smoothly following media wrapper; leaving or switching entries animates out.
- All gallery media retains rectangular (sharp) corners.
- Mobile gallery behavior is preserved.

All V11 changes and original assets are otherwise retained.
