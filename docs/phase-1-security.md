# Phase 1: security remediation

Status: code complete locally, **not committed, not deployed**. Git history still contains client documents.

## Findings and fixes

| # | Finding | Source | Fix | State |
|---|---|---|---|---|
| 1 | Client PDFs served without login | `server/app.js` | `/uploads` serves only top-level images; everything else needs a signed, expiring URL (`server/utils/documentAccess.js`) | Done |
| 1 | Public invoice page opened with a database ID alone | `controllers/invoice.controller.js` | Requires a signed share token (30 days) | Done |
| 2 | PDFs and uploads tracked in Git | `server/uploads/` | Untracked and ignored; files kept on disk | Tracking done, **history pending** |
| 3 | Authenticated download endpoints | `routes/{invoice,quotation,receipt}.routes.js` | Already existed; anonymous access is now tested | Done |
| 4 | Admin writes without permission checks | `server/routes/` | `middleware/enforcePermissions.middleware.js` on every admin router; no publish permission means drafts only | Done |
| 5 | Settings and receipts open to any admin | settings, receipt, invoice routes | Admin and super-admin only (settings writes, receipt writes, payments, mark paid, cancel) | Done |
| 6 | Job application saved the raw request body | `controllers/career.controller.js` | Field allow-list, validation, response returns only the ID | Done |
| 7 | Fallback JWT secrets and default admin password | `config/env.js`, `utils/seed.js` | Removed; server will not start without strong secrets; seed no longer prints the password | Done |
| 8 | Production secrets | hosting dashboard | `npm run check-env` added; **production not inspected** | **Pending (you)** |
| 9 | `diag.tmp.js` signed an admin token and changed a real lead | `server/` | Deleted, with the temporary invoice test. The terms backup JSON is untracked but kept on disk | Done |
| 10 | Webhook accepted unsigned events if no secret was set | `controllers/whatsappWebhook.controller.js` | Rejects with 503 | Done |

## Behaviour changes

- Invoice links already sent to clients stop working. Copy a new link from the invoice page.
- PDF links already sent over WhatsApp stop working. New links last 7 days (`DOCUMENT_LINK_TTL_HOURS`).
- Editors and content managers can no longer create receipts, record payments or change settings.
- Accounts without the delete permission can no longer bulk-delete lead contacts.
- Without `WHATSAPP_WEBHOOK_APP_SECRET`, delivery statuses and automatic WhatsApp follow-ups stop.
- Without strong `JWT_SECRET` and `REFRESH_TOKEN_SECRET`, the server does not start.

## Deployment

1. In the hosting dashboard, set `JWT_SECRET`, `REFRESH_TOKEN_SECRET` (different, 32+ characters), `WHATSAPP_WEBHOOK_APP_SECRET`, `UPLOADS_URL` (https) and `NODE_ENV=production`.
2. Run `npm run check-env` in `server/` on that host.
3. Change the password of any admin that used the published default. Check this first, even before deploying.
4. Back up `server/uploads` from the host. The files are no longer in Git, so a fresh deploy will not contain them. PDFs are regenerated when opened in the admin; locally stored images are not.
5. Deploy the server and client together. No database migration is needed.

Changing `JWT_SECRET` signs everyone out and invalidates existing signed links.

## Removing documents from Git history

Not done: it rewrites every commit and needs a force push. The files entered in the first commit and are on `main` and `feature/ui-refresh`.

1. Commit the Phase 1 changes and merge or close open work. Tell everyone with a clone.
2. Take a backup: `git clone --mirror <repo-url> backup.git`.
3. In a fresh clone, with [git-filter-repo](https://github.com/newren/git-filter-repo) installed:

   ```
   git filter-repo --invert-paths --path server/uploads --path server/migration-reports --path server/_tmp_invoice_terms_backup.json --path server/_tmp_invoice_test.mjs --path server/diag.tmp.js
   git remote add origin <repo-url>
   git push --force --all
   git push --force --tags
   ```

4. Ask GitHub Support to purge cached views. Delete old clones and forks.

If the repository has ever been public or shared, treat the documents as disclosed.

## Tests

`npm test` in `server/`: 12 passed, 0 failed. Model lookups are stubbed, so no database is used. The client production build succeeds. The Playwright tests were not run, and the changed screens were not checked in a browser.

## Not covered

- Resumes and lead attachments stored on Cloudinary have public, hard-to-guess URLs.
- Any logged-in admin can still read invoices, receipts, leads and applications.
- A user without publish permission can still edit content that is already published.
- Public lead and application endpoints have no spam protection beyond the general rate limit.
- `GET /api/careers/jobs` is public and lists position names taken from applications.
- The seed script still inserts sample projects and testimonials (Phase 2).
- The published default password remains in Git history and in your local `server/.env`.
