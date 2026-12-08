# Phase 2: public data integrity

Status: code complete locally, **not committed, not deployed**.

| # | Item | What changed | State |
|---|---|---|---|
| 1, 2, 4 | Unknown service or project showed the first item | Shows "not found"; fallback removed | Done |
| 3 | Missing pages returned HTTP 200 | `client/middleware.js` returns 404 on Vercel | Written and unit-tested, **verify on a preview deploy** |
| 5 | Sample content used as fallback | Removed from the data layer; `data/portfolio.js`, sample testimonials, team, authors, `AboutIntro.jsx` and sample seed records deleted | Done |
| 6 | Loading, empty and error states | Added to services, portfolio, detail pages and home services; `components/DataError.jsx` | Done |
| 7 | Testimonials and authors unconfirmed | Home shows only "featured" testimonials; author list is empty until confirmed | **Needs your decision** |
| 8 | Placeholder team | Removed from code and seed | Done |
| 9 | Gallery and GitHub link not shown | Added to the project page | Done |
| 10 | Industry and location project links | Matched on live category and industry (`lib/relations.js`) | Done |

## Behaviour changes

- `/services/ui-ux-design`, `/services/branding`, `/services/seo`, `/services/poster-designing`, `/services/website-maintenance` and the 8 old project URLs are now "not found". They stay in the sitemap until Phase 3.
- All author pages are "not found".
- Location pages list only services that exist in the database, and "Projects from Madurai" is now "Recent projects".
- Service pages show related projects only where the category matches.
- If the API is down, visitors see an error with a retry button.

## Real 404s

The middleware checks the API for service, project and article slugs, with a 4 second limit. If the API is slow or down, the page is served with status 200 rather than a false 404. On Vercel, the project root directory must be `client`. After a preview deploy, check:

    curl -I <preview-url>/portfolio/does-not-exist    # expect 404
    curl -I <preview-url>/portfolio                    # expect 200

## Tests

- `npm test` in `client/`: 4 passed (middleware, stubbed API).
- `npm run test:public`: 6 passed (built site, mocked API). Set `PW_CHANNEL=msedge` to use installed Edge.
- `npm test` in `server/`: 12 passed.
- `npm run build`: succeeds.

Not checked: visual layout, mobile widths, and the middleware on Vercel itself.

## To do in the live admin (not changed from here)

- The 3 live testimonials are identical to the old seed script's samples. Delete them unless each is a real, approved quote.

## Still open

- Claims such as "100% Client Satisfaction" and the location page's "projects across healthcare, e-commerce, education" are unverified.
- Draft articles in `data/blog-articles.js` carry the placeholder author "Arjun Skyntrix"; correct this before publishing (Phase 3).
- Static service descriptions and prices still supplement live services (Phase 4).
