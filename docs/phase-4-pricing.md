# Phase 4: pricing

Status: code complete locally, **not committed, not deployed**.

Approved starting prices: **website ₹9,999, app ₹15,000**.

## Where prices live

| What | File |
|---|---|
| Approved starting prices | `client/src/config/prices.js` (change here) |
| Package prices and add-ons | `client/src/data/pricing.js` (comparison tables now read from the packages) |

If a starting price changes, also update `tests/public/pricing.spec.js`.

## What changed

- The home and services FAQ, built-in service data, industry and location answers and the pricing page description now use the approved values.
- ₹24,999 no longer appears on any pre-rendered page.
- The website and mobile app service pages now show a starting price (the live records had none). For these two services, a price typed in the admin is ignored.
- E-commerce answers no longer give a starting figure; they say stores are quoted on scope.
- One draft article quoted ₹99,000 as your app starting price; it now says ₹15,000.
- The pricing page description was shortened so both prices fit in search results.

The enquiry form already prefilled the chosen package price, and its budget ranges fit these prices.

## Tests

`npm run test:public`: 13 passed. `npm test`: client 6, server 12 passed. `npm run build` pre-renders 24 pages.

## Please confirm

These figures were left as they were, because only the two starting prices were approved:

- Restaurant websites with ordering: ₹40,000 to ₹1,50,000.
- Custom e-commerce platforms: ₹50,000 to ₹2,00,000.
- Maintenance plans from ₹2,499 a month.
- A draft article on app costs gives market ranges from ₹1,00,000, which will read oddly beside your ₹15,000 package.

Draft articles already imported into the database are not changed by editing the code. Check them in the admin before publishing.
