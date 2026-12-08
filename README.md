# Wassup Matcha V19 — complete website source

Install the locked dependencies and start the development server:

```sh
npm ci
npm run dev
```

For a production build:

```sh
npm run build
npm start
```

V19 fixes the mobile hero layout and Menu gestures, reduces the desktop capybara cursor, and enlarges the floating Gallery media. Read `V19_CHANGES.md` and `V19_VALIDATION.md` for details. Start editing at `SECTION_GUIDE.md`.

On mobile, swipe the main Menu card to change drinks; swipe in the clear space above, below or beside the cards to scroll the page. The large Previous/Next Section overlays have been removed.

The ZIP contains source and existing public assets. Dependencies and generated build output are intentionally excluded.

This branch includes the requested homepage layout, responsive components, SEO metadata, sitemap, local business structured data, blog routes and Brevo-ready newsletter API.

**Pre-launch:** The address and hours are carried over from the prior website and require confirmation against the real Google Maps listing. Video footage is placeholder. Rewards ratios are not configured. Newsletter requires Brevo environment variables.
