# Deployment

Nothing deploys from these instructions automatically. Run each step yourself.

## Environments

| | Website | API | Database |
|---|---------|-----|----------|
| Development | `localhost:5173` | `localhost:5000` | local MongoDB |
| Staging | Vercel preview | a second Render service | a separate database |
| Production | `www.skyntrixtechnologies.in` | `skyntrixtechnologies.onrender.com` | production database |

Staging does not exist yet. A Vercel preview calls the **production** API unless
`VITE_API_URL` is set for the Preview environment.

## API (Render)

Start command: `npm run start -w server`.

Required: `NODE_ENV=production`, `MONGODB_URI`, `JWT_SECRET`, `REFRESH_TOKEN_SECRET`,
`APP_URL` (the website; used in reset and unsubscribe links), `CLIENT_URL`, `ADMIN_URL`,
`CORS_ORIGINS`, SMTP settings, Cloudinary settings.

As needed: `REFRESH_COOKIE_SAMESITE=none` (website and API on different sites),
`WHATSAPP_WEBHOOK_APP_SECRET` (webhooks are rejected without it),
`FORM_RATE_LIMIT_MAX`, `DOCUMENT_LINK_SECRET`.

See `server/.env.example` for the full list.

Without Cloudinary, uploads go to the server disk, which is lost on redeploy unless a
persistent disk is attached.

## Website (Vercel)

Root directory `client`; settings come from `client/vercel.json`.
Set `VITE_API_URL` and `VITE_SITE_URL`.

## Release order

1. Back up the database and `server/uploads`.
2. Deploy the API, then check `GET /api/services`.
3. Deploy the website to a preview and check: home, a service, a project, an unknown
   address (expect HTTP 404), `/sitemap.xml`, `/admin/login`.
4. Promote to production.
5. Send a real password-reset email, a test careers application and a newsletter
   sign-up, then use its unsubscribe link.

## Rollback

Redeploy the previous Vercel deployment and Render build. No database migration is needed.
After rolling back the API, admins sign in again.

## Pending one-time tasks

Listed under "before deploying" and "open" in the `docs/phase-*.md` files, including
removing client documents from Git history (`docs/phase-1-security.md`).
