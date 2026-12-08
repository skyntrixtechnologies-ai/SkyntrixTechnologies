# Phase 3: SEO, AEO and GEO

Status: code complete locally, **not committed, not deployed**. Behaviour on Vercel is unverified.

| # | Item | What changed | State |
|---|---|---|---|
| 1, 10 | Metadata audit | Duplicate description, robots and WebSite tags removed from `index.html`; duplicate title between a service and the Madurai page fixed; long descriptions cut at a word; two descriptions no longer promote services that are not offered | Done |
| 2, 3 | Sitemap from published content | `client/middleware.js` builds `/sitemap.xml` from the API; the hand-written file is deleted | Done, verify on preview |
| 4 | Broken blog URLs | Only published articles are listed | Done |
| 5 | Publish only verified articles | The live blog has none. Nothing was published | **Needs you** |
| 6 | Canonicals and duplicates | No canonical on noindex pages; `/solutions` canonicalises to `/pricing` and is not listed | Done |
| 7 | Structured data | Duplicate BreadcrumbList and FAQPage removed; Article author is the company unless the author is confirmed; unsupported project fields removed | Done (parsed and type-checked; not run through Google's validator) |
| 8 | robots.txt and OAI-SearchBot | Explicit allow group with private paths blocked. The live site answered 200 to an OAI-SearchBot user agent | Done |
| 9 | Complete content without JavaScript | `client/scripts/prerender.mjs` writes HTML for each indexable page at build time | Done, verify on preview |

## How pre-rendering behaves

- It runs in `npm run build` and reads the public API (24 pages today).
- **New or edited content reaches the pre-rendered HTML only after a redeploy.** Browsers still fetch the latest data, and the sitemap updates within about an hour. A Vercel Deploy Hook triggered after publishing would close this gap.
- If the API is unreachable during a build, the deploy continues **without** pre-rendering and logs `WARNING: pages were NOT pre-rendered`.
- Other routes are served from `app.html`, an empty shell.

## Check on a Vercel preview before production

    curl -s <preview>/about | grep -o "<h1[^>]*>"          # content is in the HTML
    curl -sI <preview>/portfolio/does-not-exist            # 404
    curl -s <preview>/sitemap.xml | head                   # XML from live data
    curl -s <preview>/admin/login | grep -c __PRELOAD__    # 0

Then resubmit the sitemap in Google Search Console.

## Tests

- `npm run test:public`: 11 passed (local server imitating Vercel, mock API).
- `npm test`: client 6 passed, server 12 passed.
- `npm run build`: succeeds and pre-renders 24 pages.

## Content issues found (edit in the admin)

- The four live service summaries are 22 to 53 characters long, so their search descriptions are very thin.
- Three project titles exceed about 60 characters before the company name and will be cut in results.
- With no published articles, `/blog` is left out of the sitemap.

## Decisions for you

- `sameAs` in the Organization data and the footer list social profiles (`twitter.com/skyntrix`, `facebook.com/skyntrix` and others) that were not verified as yours. Remove any that are not.
- `robots.txt` still blocks GPTBot, ChatGPT-User, CCBot, Google-Extended, anthropic-ai and Applebot-Extended. Blocking ChatGPT-User stops ChatGPT opening your pages when a user asks about them.
- Draft articles carry the placeholder author "Arjun Skyntrix"; correct it before publishing.
