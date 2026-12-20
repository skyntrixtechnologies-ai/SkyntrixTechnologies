# Browser test report, page by page

Tested 8 December 2026 with Playwright 1.64.1.

## Summary

- **Live public site:** 35 addresses in 6 browsers. No failures.
- **Logged-in admin screens:** 21 screens in 6 browsers, on a local build with fake data.
- **Visitor actions:** 6 checks in each browser.
- **One serious server problem** was found during testing (below). It is not tied to any page or browser.

| Browser | Version | Screen |
|---|---|---|
| Chromium | 156.0.8078.4 | 1366 × 768 |
| Edge | 158.0.4370.61 | 1366 × 768 |
| Firefox | 157.0 | 1366 × 768 |
| WebKit | 27.2 | 1366 × 768 |
| Android | 156.0.8078.4 | Pixel 7 (emulated) |
| iPhone | 27.2 | iPhone 14 (emulated, WebKit) |

WebKit is the engine used by Safari; real Safari and real phones were not tested.

## Serious issue: one rate limit shared by all visitors

The API allows about 200 requests per 15 minutes in total, not per visitor. `server/app.js`
does not set `trust proxy`, so behind Render every request appears to come from the same
address. During the first test run the limit ran out, and a request from a second network
was refused too (HTTP 429, same countdown). While it is exhausted, enquiry forms, admin
actions and live content fail for everyone. **This affects the live site now.**

Fix: set `app.set("trust proxy", 1)` in `server/app.js`, deploy, and confirm that two
networks get separate counts. Do this before the new API goes live, because the new form
limits (20 per 15 minutes) would otherwise be shared as well.

Also: the API was still running the previous release when tested, so the new security
fixes are not live.

## What "Pass" means

The page returned the expected status and showed no script errors, console errors, broken
images, failed requests or sideways scrolling. Layout was reviewed by eye for a sample of
pages on desktop and iPhone only, with no problems seen.

## Live public pages

### Main pages

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/about` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/services` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/portfolio` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/pricing` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/contact` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/solutions` | Pass | Pass | Pass | Pass | Pass | Pass | Same page as Pricing by design |
| `/blog` | Pass | Pass | Pass | Pass | Pass | Pass | 2 form field(s) without an accessible label; No articles published |
| `/careers` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/privacy` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/terms` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/unsubscribe` | Pass | Pass | Pass | Pass | Pass | Pass | - |

### Service pages

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/services/website-development` | Pass | Pass | Pass | Pass | Pass | Pass | Search description only 53 characters |
| `/services/mobile-app-development` | Pass | Pass | Pass | Pass | Pass | Pass | Title 66 characters, likely cut off in Google; Search description only 40 characters |
| `/services/social-media-marketing` | Pass | Pass | Pass | Pass | Pass | Pass | Title 66 characters, likely cut off in Google; Search description only 37 characters |
| `/services/seo-optimization` | Pass | Pass | Pass | Pass | Pass | Pass | Search description only 22 characters |

### Project pages

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/portfolio/sk-gym-gym-management-fitness-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 66 characters, likely cut off in Google |
| `/portfolio/soulfulbites-home-bakery-e-commerce-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 70 characters, likely cut off in Google |
| `/portfolio/lumire-beauty-salon-booking-e-commerce-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 76 characters, likely cut off in Google |
| `/portfolio/sk-boutique-fashion-lifestyle-e-commerce-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 77 characters, likely cut off in Google |
| `/portfolio/lead-follow-up-crm-sales-lead-management` | Pass | Pass | Pass | Pass | Pass | Pass | Title 66 characters, likely cut off in Google |
| `/portfolio/law-farm-premium-law-firm-website-client-management-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 88 characters, likely cut off in Google |
| `/portfolio/realestate-premium-property-listing-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 70 characters, likely cut off in Google |
| `/portfolio/ks-resort-restaurant-management-online-ordering-platform` | Pass | Pass | Pass | Pass | Pass | Pass | Title 84 characters, likely cut off in Google |

### Industry and location pages

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/industries/education` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/industries/ecommerce` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/industries/restaurants` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/industries/real-estate` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/industries/small-business` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/locations/madurai` | Pass | Pass | Pass | Pass | Pass | Pass | - |

### Admin sign-in pages

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/admin/login` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/admin/forgot-password` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/admin/reset-password` | Pass | Pass | Pass | Pass | Pass | Pass | Opened without a token; reset not submitted |

### Missing pages

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/this-page-does-not-exist` | Pass | Pass | Pass | Pass | Pass | Pass | Correctly returns 404 |
| `/services/does-not-exist` | Pass | Pass | Pass | Pass | Pass | Pass | Correctly returns 404 |

## Logged-in admin screens (local, fake data)

Empty lists only. Detail and edit screens for a single record (lead, quotation, invoice,
receipt) were not tested, and nothing was saved.

| Page | Chromium | Edge | Firefox | WebKit | Android | iPhone | Notes |
|---|---|---|---|---|---|---|---|
| `/admin/dashboard` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/admin/services` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/portfolio` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/team` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/testimonials` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/blog` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/leads` | Pass | Pass | Pass | Pass | Pass | Pass | 2 form field(s) without an accessible label |
| `/admin/pipeline` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/lead-contacts` | Pass | Pass | Pass | Pass | Pass | Pass | 6 form field(s) without an accessible label |
| `/admin/lead-contacts/create` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/admin/lead-contacts/history` | Pass | Pass | Pass | Pass | Pass | Pass | 2 form field(s) without an accessible label |
| `/admin/quotations` | Pass | Pass | Pass | Pass | Pass | Pass | 6 form field(s) without an accessible label |
| `/admin/quotations/create` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/admin/invoices` | Pass | Pass | Pass | Pass | Pass | Pass | 7 form field(s) without an accessible label |
| `/admin/invoices/create` | Pass | Pass | Pass | Pass | Pass | Pass | 1 form field(s) without an accessible label |
| `/admin/receipts` | Pass | Pass | Pass | Pass | Pass | Pass | 4 form field(s) without an accessible label |
| `/admin/requirements` | Pass | Pass | Pass | Pass | Pass | Pass | 7 form field(s) without an accessible label |
| `/admin/careers` | Pass | Pass | Pass | Pass | Pass | Pass | 2 form field(s) without an accessible label |
| `/admin/newsletter` | Pass | Pass | Pass | Pass | Pass | Pass | 2 form field(s) without an accessible label |
| `/admin/settings` | Pass | Pass | Pass | Pass | Pass | Pass | - |
| `/admin/admins` | Pass | Pass | Pass | Pass | Pass | Pass | - |

## Visitor actions on the live site

| Action | Chromium | Edge | Firefox | WebKit | Android | iPhone |
|---|---|---|---|---|---|---|
| menu navigation reaches the About page | Pass | Pass | Pass | Pass | Pass | Pass |
| consultation popup opens and closes with Escape | Pass | Pass | Pass | Pass | Pass | Pass |
| contact form shows validation errors when empty | Pass | Pass | Pass | Pass | Pass | Pass |
| careers form refuses a missing resume | Pass | Pass | Pass | Pass | Pass | Pass |
| floating contact button opens options | Pass | Pass | Pass | Pass | Pass | Pass |
| cookie banner appears and Decline hides it | Pass | Pass | Pass | Pass | Pass | Pass |

## Recommended fixes, in order

1. Set `trust proxy` and deploy the API (back up `server/uploads` first).
2. Write fuller service summaries in the admin; they are used as search descriptions.
3. Shorten the long project titles.
4. Label the search and filter fields on Blog and the admin lists.

## Limits of this test

- Nothing was submitted on the live site: no enquiry, application, sign-up or login.
- To avoid exhausting the limit again, pages and data were fetched once and reused across
  browsers, so load speed was not measured.
- The invoice page, offline screen and the Expo mobile app were not tested.
- In Firefox the careers check timed out once and passed on the rerun.
