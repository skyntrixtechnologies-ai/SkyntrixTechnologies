# Phase 6: UX and performance

Status: implemented and tested locally. Not deployed.

| # | Item | Done |
|---|------|------|
| 1 | Phone links | Every public link dials `+91...`; three were missing the `+` |
| 2 | Accessible popups | Consultation, exit and admin dialogs: focus moves in and is kept, Escape closes, focus returns |
| 3 | Careers | Application form with PDF resume; server checks the file is really a PDF, removes temp files, limits submissions |
| 4 | Unsubscribe | `/unsubscribe` page, link in the welcome email, and a way to request a link |
| 5 | Consent | Analytics loads only after Accept; "Cookie settings" in the footer changes the choice |
| 6 | Lazy admin | Admin panel (about 250 KB compressed) and invoice viewer load only when opened |
| 7 | Images | Smaller logos, right-sized Cloudinary images, lazy loading, loading state for lazy screens |
| 8 | Lint | ESLint installed, broken config rewritten, unused code removed, 0 warnings |
| 9 | Docs | `README.md` and `docs/deployment.md` |

## Also fixed

- Deleting an application did not delete its resume from Cloudinary.
- Phase 5 gap: Contact page, footer social links, structured data and legal pages read
  contact details once at load, so approved settings did not reach them.
- Development pointed at the production API (`client/.env.development`).

## Please review

- The cookie section of the privacy policy changed to match the site: the "marketing
  cookies for retargeting" line was removed. Add it back, behind consent, if you run ads pixels.
- Analytics numbers will drop, because visitors who do not accept are no longer counted.

## Tests

Server 24, client 10, browser 22: all passed. Lint clean. No real database or email.

## Open

- Resumes stored on Cloudinary can be opened by anyone who has the exact link.
- Unsubscribe emails have no one-click `List-Unsubscribe` header. Newsletters sent
  outside this system must use the admin export and skip inactive addresses.
- Main public script is still about 190 KB compressed.
- Not measured with Lighthouse or tested with a screen reader.
- `npm audit --omit=dev`: 2 critical (`mongoose`, `proxy-addr`), 12 high (including `axios`, `multer`, `nodemailer`, `compression`), 4 moderate. Not upgraded in this phase.
