# Phase 5: Admin

Status: implemented and tested locally. Not committed by this phase, not deployed.

## Findings and fixes

| # | Finding | Source | Fix |
|---|---------|--------|-----|
| 1 | No password reset screens; reset links led nowhere | `client/src/admin` | Forgot and reset pages, link on sign-in |
| 1 | Missing token caused a server error; mail failure could reveal an account; lockout survived a reset | `server/controllers/auth.controller.js`, `validations/auth.validation.js` | Token validated, email sent without blocking the reply, lockout cleared |
| 1 | Analytics loaded on admin and invoice URLs, which carry private tokens | `client/index.html` | Not loaded on `/admin` or `/invoice` |
| 2 | Portfolio save called an undefined `close()` | `admin/pages/Portfolio.jsx` | Closes the modal |
| 3 | Empty status failed validation; status endpoint accepted any value | `CrudPage.jsx`, `Portfolio.jsx`, `crud.factory.js` | Forms default to Draft, empty status ignored, endpoint validates |
| - | Renaming a project or service changed its URL | portfolio and service controllers | URL changes only when a new slug is sent |
| 4 | Thumbnail never previewed | `Portfolio.jsx`, `CrudPage.jsx` | Shows the saved image or the newly chosen file |
| 5 | Repeated clicks could submit twice; a loading button could be re-enabled | `admin/api.js`, `Ui.jsx` | Identical writes in flight are sent once |
| 6 | Website ignored admin settings; public endpoint returned the whole record | settings controller and model, `lib/applySettings.js` | Approval switch (off by default), contact fields only |
| 7 | Web admin never refreshed its session | `admin/api.js`, `lib/sessionRetry.js` | One refresh and retry on an expired token |
| 7 | Refresh token stored in plain text, returned in the response, usable by deactivated accounts; logout failed once expired | auth controller and routes, `token.service.js` | Hashed, cookie only, account checked, logout always revokes |

## Behaviour changes

- New services and testimonials now start as **Draft** (they used to start published). Choose Published to show them.
- `POST /api/auth/refresh` reads the cookie only. The mobile app does not call it.
- `GET /api/settings` now returns `{ published, company, social }`.

## Connected settings

Tagline, email, careers email, phone, WhatsApp, address, hours and social links.
Not connected: company name, logos, SEO, footer text, analytics IDs, and the static
structured data in `index.html`.

## Deployment

1. On Render, check `APP_URL=https://www.skyntrixtechnologies.in` (used in reset links) and that SMTP is configured. Without SMTP, reset emails are skipped.
2. On Render, set `REFRESH_COOKIE_SAMESITE=none` while the website and API are on different sites.
3. Deploy the API and website, then redeploy the website after changing settings so pre-rendered pages pick them up.
4. In Admin > Settings, **correct the values before turning on the approval switch**. The live record still holds placeholders (`hello@skyntrix.com`, an old tagline, `careers@skyntrix.com`).
5. Send yourself one real reset email.

No database migration is needed.

## Tests

- Server: 21 passed (9 new). No database; model calls are stubbed.
- Client: 10 passed (4 new).
- Browser, mocked API: 16 passed (3 new).

## Not verified or still open

- Real email delivery, and session refresh across the Vercel and Render domains.
- Browsers that block third-party cookies will still sign out after one day. Serving the API from a subdomain of the website fixes this.
- The access token is kept in `localStorage` and stays valid until it expires, even after logout.
- One refresh token per admin: signing in on a second device ends refresh on the first.
- A retry after a network timeout can still create a duplicate record; that needs server-side idempotency keys.
