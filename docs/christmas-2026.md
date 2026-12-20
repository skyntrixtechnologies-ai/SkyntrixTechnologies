# Christmas 2026 campaign

All code lives in `client/src/components/christmas/` (config, components, `christmas.css`).

## Switching features
Edit `CHRISTMAS_CONFIG` in `client/src/components/christmas/config.js`: `enabled`, `startDate`/`endDate`
(IST, end date inclusive), and each entry under `features`. After `endDate` everything disappears by itself,
even in tabs left open. No redeploy is needed for that.

## Removing it completely (after the season)
1. Delete `client/src/components/christmas/` and `client/tests/christmas.test.js`.
2. Remove the hook lines: `PublicShell.jsx` (provider + layer), `Navbar.jsx` (lights),
   `Logo.jsx` (hat), `Footer.jsx` (greeting),
   `sections/Hero.jsx` (decoration),
   `pages/Home.jsx` (countdown band),
   `PageHero.jsx` and `pages/Services|Portfolio|Pricing.jsx` (header decoration), `CtaSection.jsx` (banner), `SplashScreen.jsx` (`data-splash`), Search for `christmas`.

## Deploy
`cd client && npm test && npm run build`, then deploy as usual. Nothing server-side changes.

## Notes
- Christmas UI is added after the page loads, so the prerendered HTML (and SEO tags) are unchanged.
- Visitor choices are in localStorage under `skyntrix_xmas-2026_popup` and `skyntrix_xmas-2026_snow`.
