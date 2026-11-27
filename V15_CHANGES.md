# Wassup Matcha V15

- Removed Menu intro, background WASSUP/MATCHA text, counters, and card numbering.
- Preserved the center-focused rectangular card stack with items above and below.
- Replaced 480ms wheel lockout with a continuous requestAnimationFrame position interpolator.
- Wheel speed contributes directly to card travel; cards loop infinitely in both directions.
- Scoped card-wheel handling to the center stage; scrolling outside its left/right boundaries scrolls the page normally. Added Lenis wheel/touch prevention attributes.
- Enabled mouse dragging, mobile pointer swiping, and keyboard arrows within the card stage.
- Reduced responsive drink names, with KNOW MORE expansion on desktop hover and persistent label on touch screens.
- Each card now navigates to the existing dedicated /stories/[slug] page; removed inline story section.
- Retained muted-by-default optional sound and all V14 non-menu sections.
- Menu photos are the V14 temporary Pexels reference images, not official café photos. Story pages use existing item data and avoid inventing ingredients.
