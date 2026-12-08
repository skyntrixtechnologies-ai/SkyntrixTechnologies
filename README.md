# Skyntrix Technologies

Company website and admin panel.

| Folder | What it is | Runs on |
|--------|-----------|---------|
| `client/` | React + Vite website and admin panel (`/admin`) | Vercel |
| `server/` | Express + MongoDB API | Render |
| `mobile/` | Expo admin app (not part of the npm workspaces) | devices |

## Local setup

Needs Node 22 and a MongoDB running on your machine.

```bash
npm install
cp server/.env.example server/.env   # then fill it in
npm run check-env -w server          # reports weak or missing secrets
npm run seed -w server               # first admin; set SEED_ADMIN_PASSWORD (12+ characters)
npm run dev                          # website on :5173, API on :5000
```

In development the website calls `/api`, which Vite forwards to your local API.
Never point development or tests at the production database or API.

## Commands

| Command | Purpose |
|---------|---------|
| `npm run build` | Production build and pre-rendering (reads published content from the API) |
| `npm run lint` | Lint the website |
| `npm test -w server` | API tests, no database needed |
| `npm test -w client` | Logic and routing-middleware tests |
| `npm run test:public` | Browser tests against a mocked API. Set `PW_CHANNEL=msedge` to use installed Edge |

`npm run test:public` leaves mock content in `client/build`; run `npm run build` again before using that folder.

## How a few things work

- Published services and projects come from the API. There is no sample fallback content.
- Pages are pre-rendered at build time, so redeploy the website after publishing content.
- Private files under `server/uploads` are served only through signed, expiring links.
- Google Analytics loads only after the visitor accepts it.

Deployment: [docs/deployment.md](docs/deployment.md). Change history: `docs/phase-*.md`.
