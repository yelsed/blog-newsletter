# Fonts are served from our own origin

Status: decided while building slice 1 of the homepage, 2026-11-30. The build plan the owner accepted names it.

The site linked Bricolage Grotesque and Figtree from Google Fonts. Every visit told a third party which page was opened, and the approved design uses other typefaces anyway.

Onest and Unbounded are now two variable font files in `frontend/public/fonts/`, declared in `frontend/assets/css/yelsed/fonts.css` with `font-display: swap` and preloaded in `nuxt.config.ts`. The files are decoded from `components/yelsed/fonts.css` in the component library, where they were embedded as text; as files they are cached on their own and do not hold up the stylesheet.

The wordmark needs no font. Its letters e, l, s and d are outlines of Krona One, drawn into `BrandLogo.vue`. All three typefaces are under the SIL Open Font License; the notices are in `frontend/public/fonts/font-licenses.txt`.

## What keeps it true

- A unit test fails when `nuxt.config.ts` or a stylesheet names an address on another origin.
- A browser test loads the homepage and fails on any request to another origin.

## What it costs

The admin screens and the older parts were set in the Google typefaces. They now show Onest and Unbounded, without having been designed for them. They get their own look when they are rebuilt.
