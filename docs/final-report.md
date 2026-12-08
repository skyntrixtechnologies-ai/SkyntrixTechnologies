# Production audit remediation: final report

Date: 8 December 2026. Phases 1 to 7 are implemented and tested locally.
**Nothing is committed or deployed**, and nothing was tested against the production database.

Not finished: removing client documents from Git history, setting production secrets,
and checking the site on a real Vercel preview. See section 6.

## 1. Initial findings mapped to source files

| Area | Finding | Source | State |
|---|---|---|---|
| Security | Client PDFs served without login; invoices opened by ID alone | `server/app.js`, `invoice.controller.js` | Fixed |
| Security | Client documents tracked in Git | `server/uploads/` | Untracked; **history still holds them** |
| Security | Admin writes without permission checks | `server/routes/` | Fixed |
| Security | Fallback secrets, default admin password | `config/env.js`, `utils/seed.js` | Fixed in code; **change live passwords** |
| Security | Raw request body saved; unsigned webhooks accepted | `career.controller.js`, `whatsappWebhook.controller.js` | Fixed |
| Security | Temporary script that altered a real lead | `server/diag.tmp.js` | Deleted |
| Data | Unknown slug showed the first item; sample content as fallback | `ServiceDetail.jsx`, `ProjectDetail.jsx`, `lib/site-data.js` | Fixed |
| SEO | Missing pages returned 200; static sitemap with dead URLs; empty HTML | `vercel.json`, `public/sitemap.xml` | Fixed, **unverified on Vercel** |
| Pricing | Conflicting starting prices | `data/*.js`, `pages/Pricing.jsx` | Fixed: ₹9,999 websites, ₹15,000 apps |
| Admin | No password reset screens; portfolio save crashed; empty status; no preview | `client/src/admin/` | Fixed |
| Admin | Settings ignored by the website; weak session handling | settings and auth controllers | Fixed |
| UX | Phone links, popups, careers, unsubscribe, consent, bundle size, lint | `client/src/` | Fixed |
| Forms | Public enquiry endpoint had no validation or submission limit | `routes/lead.routes.js` | Fixed (Phase 7) |
| Dependencies | 3 critical, 16 high advisories | `package-lock.json` | 0 critical; 4 high remain (unused Prisma) |

Detail per phase: `phase-1-security.md` to `phase-6-ux-performance.md`. Google site name: `site-name.md`.

## 2. Files modified and created

See [the appendix](#appendix-changed-files).

## 3. Security remediation

- Private files need a signed, expiring link. Invoice pages need a signed share token.
- Every admin write checks permissions; publishing and money actions are restricted.
- No fallback secrets. The server does not start with weak ones (`npm run check-env`).
- Password reset gives the same answer for any email and uses single-use, hashed tokens.
- Refresh tokens are hashed, cookie-only, and refused for deactivated accounts.
- Public forms (enquiry, careers, newsletter) are validated or checked and rate limited.
- Analytics never loads on admin, invoice or unsubscribe addresses.

Behaviour changes to tell your team: previously sent invoice and PDF links stop working,
editors can no longer record payments or change settings, and WhatsApp delivery updates
need `WHATSAPP_WEBHOOK_APP_SECRET`.

## 4. SEO remediation

- Real 404s and a sitemap generated from published content.
- Indexable pages are pre-rendered (24 today). Redeploy after publishing content.
- Unique titles and descriptions, corrected canonicals and structured data.
- `OAI-SearchBot` allowed; private paths blocked.
- One approved starting price for websites and apps.

Not run: Google's rich results test, Search Console, Lighthouse.

## 5. Test results

| Suite | Result |
|---|---|
| Server (`npm test -w server`) | 25 passed |
| Client (`npm test -w client`) | 10 passed |
| Browser (`npm run test:public`, Edge) | 28 passed |
| Static domain scan | 1 passed |
| Lint | 0 warnings |
| Clean install from lockfile | Succeeded |
| Production build | Succeeded, 24 pages pre-rendered |

| Required test | Covered by |
|---|---|
| All public routes, mobile and tablet | `routes.spec.js` |
| Service, project, blog 404 and blog pages | `routes.spec.js`, `integrity.spec.js`, `seo.spec.js` |
| Sitemap and robots.txt | `seo.spec.js`, `client/tests/middleware.test.js` |
| Pricing consistency | `pricing.spec.js` |
| Contact and careers validation | `routes.spec.js`, `ux.spec.js`, `server/tests/ux.test.js` |
| Admin authorization and document access | `server/tests/security.test.js` |
| Password reset | `server/tests/admin.test.js`, `admin.spec.js` |

Limits: the database and email are stubbed or mocked, and Vercel is imitated locally.
The mobile check detects sideways scrolling and script errors; it does not judge layout.
The Expo app and the older PDF end-to-end suite (`domain-migration.spec.js`) were not run.

## 6. Unresolved issues

**Before deploying**
1. Change the password of any admin that used the published default.
2. Set production secrets and SMTP on Render.
3. Back up `server/uploads` on the host.
4. Verify a Vercel preview (404s, sitemap, pre-rendered pages).

**Decisions for you**
- Rewrite Git history to remove client documents (steps in `phase-1-security.md`).
- Delete the 3 live testimonials unless real; confirm authors and social profiles.
- Correct admin settings before switching approval on.
- Confirm the other prices listed in `phase-4-pricing.md`.
- Remove `prisma`, `@prisma/client` and `zod` if the "Quick Park" schema is not needed. No server code imports them. This clears the 4 high advisories. Check the Render build command first.

**Known limitations**
- Cloudinary resumes and attachments open for anyone with the exact link.
- Any signed-in admin can read invoices, leads and applications.
- A user without publish permission can still edit content that is already published.
- The admin access token is kept in `localStorage` and survives logout until it expires.
- Browsers blocking third-party cookies sign admins out after a day.
- No server-side protection against a duplicate record after a network retry.
- 7 moderate advisories remain in developer tools (`eslint`, `nodemon`).
- There is no staging environment.

## 7. Deployment and migration

Follow [deployment.md](deployment.md). No database migration is needed.

Dependency upgrades in this release: `react-router-dom` 6 to 7, `nodemailer` 9 to 10,
`vite` 5 to 6, and patch or minor updates to `mongoose`, `multer`, `axios` and others.
Both hosts need Node 20 or newer (tested on 22). After deploying, send a real email
with a PDF attachment (a quotation or invoice) to confirm the new mail library.

## Appendix: changed files

From `git status` on 8 December 2026. `.opencode/summary.md`, if listed, is tool output; leave it out of the commit.

### Created (52)

- `client/middleware.js`
- `client/scripts/prerender.mjs`
- `client/src/PublicShell.jsx`
- `client/src/admin/components/AuthCard.jsx`
- `client/src/admin/pages/ForgotPassword.jsx`
- `client/src/admin/pages/ResetPassword.jsx`
- `client/src/admin/useFilePreview.js`
- `client/src/assets/logo-160.png`
- `client/src/assets/logo-full-600.png`
- `client/src/components/CareerForm.jsx`
- `client/src/components/ConsentBanner.jsx`
- `client/src/components/DataError.jsx`
- `client/src/config/prices.js`
- `client/src/entry-server.jsx`
- `client/src/lib/analytics.js`
- `client/src/lib/applySettings.js`
- `client/src/lib/cdnImage.js`
- `client/src/lib/dedupeInFlight.js`
- `client/src/lib/preload.js`
- `client/src/lib/publicRoutes.js`
- `client/src/lib/relations.js`
- `client/src/lib/sessionRetry.js`
- `client/src/lib/useDialog.js`
- `client/src/pages/Unsubscribe.jsx`
- `client/tests/admin.test.js`
- `client/tests/middleware.test.js`
- `docs/deployment.md`
- `docs/phase-1-security.md`
- `docs/phase-2-data-integrity.md`
- `docs/phase-3-seo.md`
- `docs/phase-4-pricing.md`
- `docs/phase-5-admin.md`
- `docs/phase-6-ux-performance.md`
- `server/config/secrets.js`
- `server/middleware/enforcePermissions.middleware.js`
- `server/middleware/resumeUpload.middleware.js`
- `server/scripts/check-env.js`
- `server/tests/admin.test.js`
- `server/tests/security.test.js`
- `server/tests/ux.test.js`
- `server/utils/documentAccess.js`
- `server/utils/unsubscribeToken.js`
- `tests/public/admin.spec.js`
- `tests/public/content.mjs`
- `tests/public/integrity.spec.js`
- `tests/public/mock-api.mjs`
- `tests/public/playwright.config.js`
- `tests/public/pricing.spec.js`
- `tests/public/routes.spec.js`
- `tests/public/seo.spec.js`
- `tests/public/serve.mjs`
- `tests/public/ux.spec.js`

### Modified (120)

- `.gitignore`
- `.opencode/summary.md`
- `README.md`
- `client/.env.development`
- `client/.eslintrc.cjs`
- `client/index.html`
- `client/package.json`
- `client/public/robots.txt`
- `client/src/App.jsx`
- `client/src/admin/AdminRoutes.jsx`
- `client/src/admin/api.js`
- `client/src/admin/components/CrudPage.jsx`
- `client/src/admin/components/Layout.jsx`
- `client/src/admin/components/LeadTimeline.jsx`
- `client/src/admin/components/Sidebar.jsx`
- `client/src/admin/components/Ui.jsx`
- `client/src/admin/components/invoices/InvoicePreviewModal.jsx`
- `client/src/admin/components/pipeline/ContactPipelineView.jsx`
- `client/src/admin/components/pipeline/LeadPipelineView.jsx`
- `client/src/admin/components/requirements/PageFormModal.jsx`
- `client/src/admin/components/requirements/RequirementFormModal.jsx`
- `client/src/admin/pages/LeadDetail.jsx`
- `client/src/admin/pages/Login.jsx`
- `client/src/admin/pages/Portfolio.jsx`
- `client/src/admin/pages/Settings.jsx`
- `client/src/admin/pages/invoices/CreateInvoice.jsx`
- `client/src/admin/pages/invoices/InvoiceDetail.jsx`
- `client/src/admin/pages/invoices/Invoices.jsx`
- `client/src/admin/pages/lead-contacts/LeadContactDetail.jsx`
- `client/src/admin/pages/requirements/Requirements.jsx`
- `client/src/admin/utils/requirementPDF.js`
- `client/src/components/ConsultModal.jsx`
- `client/src/components/ExitIntentPopup.jsx`
- `client/src/components/FloatingContactWidget.jsx`
- `client/src/components/Footer.jsx`
- `client/src/components/HeroVisual.jsx`
- `client/src/components/LeadForm.jsx`
- `client/src/components/Logo.jsx`
- `client/src/components/ProjectFan.jsx`
- `client/src/components/ProjectVisual.jsx`
- `client/src/components/Seo.jsx`
- `client/src/components/StickyWhatsApp.jsx`
- `client/src/components/TestimonialCard.jsx`
- `client/src/config/site.js`
- `client/src/data/authors.js`
- `client/src/data/blog-articles.js`
- `client/src/data/content.js`
- `client/src/data/industries.js`
- `client/src/data/locations.js`
- `client/src/data/pricing.js`
- `client/src/data/services.js`
- `client/src/lib/SiteDataContext.jsx`
- `client/src/lib/content.js`
- `client/src/lib/site-data.js`
- `client/src/lib/useMediaQuery.js`
- `client/src/main.jsx`
- `client/src/pages/About.jsx`
- `client/src/pages/Blog.jsx`
- `client/src/pages/BlogPost.jsx`
- `client/src/pages/Careers.jsx`
- `client/src/pages/Contact.jsx`
- `client/src/pages/IndustryPage.jsx`
- `client/src/pages/InvoiceView.jsx`
- `client/src/pages/LocationPage.jsx`
- `client/src/pages/Portfolio.jsx`
- `client/src/pages/Pricing.jsx`
- `client/src/pages/PrivacyPolicy.jsx`
- `client/src/pages/ProjectDetail.jsx`
- `client/src/pages/ServiceDetail.jsx`
- `client/src/pages/Services.jsx`
- `client/src/pages/TermsConditions.jsx`
- `client/src/sections/BlogPreview.jsx`
- `client/src/sections/HomeFAQ.jsx`
- `client/src/sections/ServicesOverview.jsx`
- `client/src/sections/TeamSection.jsx`
- `client/vercel.json`
- `client/vite.config.js`
- `package-lock.json`
- `package.json`
- `server/.env.example`
- `server/app.js`
- `server/config/env.js`
- `server/controllers/auth.controller.js`
- `server/controllers/career.controller.js`
- `server/controllers/crud.factory.js`
- `server/controllers/invoice.controller.js`
- `server/controllers/newsletter.controller.js`
- `server/controllers/portfolio.controller.js`
- `server/controllers/service.controller.js`
- `server/controllers/settings.controller.js`
- `server/controllers/whatsappWebhook.controller.js`
- `server/middleware/permission.middleware.js`
- `server/middleware/rateLimit.middleware.js`
- `server/models/WebsiteSettings.model.js`
- `server/package.json`
- `server/routes/auth.routes.js`
- `server/routes/blog.routes.js`
- `server/routes/career.routes.js`
- `server/routes/invoice.routes.js`
- `server/routes/lead.routes.js`
- `server/routes/leadContact.routes.js`
- `server/routes/newsletter.routes.js`
- `server/routes/portfolio.routes.js`
- `server/routes/quotation.routes.js`
- `server/routes/receipt.routes.js`
- `server/routes/requirement.routes.js`
- `server/routes/service.routes.js`
- `server/routes/settings.routes.js`
- `server/routes/team.routes.js`
- `server/routes/testimonial.routes.js`
- `server/services/cloudinary.service.js`
- `server/services/invoice.service.js`
- `server/services/mailer.service.js`
- `server/services/quotation.service.js`
- `server/services/receipt.service.js`
- `server/services/token.service.js`
- `server/utils/seed.js`
- `server/validations/auth.validation.js`
- `server/validations/crud.validation.js`
- `tests/e2e/domain-migration.spec.js`

### Deleted or untracked (47)

- `client/public/sitemap.xml`
- `client/src/data/portfolio.js`
- `client/src/sections/AboutIntro.jsx`
- `server/_tmp_invoice_terms_backup.json`
- `server/_tmp_invoice_test.mjs`
- `server/diag.tmp.js`
- `server/migration-reports/blog-migration-1795613113106.json`
- `server/migration-reports/blog-migration-1795613126599.json`
- 39 files under `server/uploads/` (kept on disk)
