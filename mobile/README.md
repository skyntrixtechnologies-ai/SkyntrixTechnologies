# Skyntrix Admin — Mobile

React Native (Expo) rewrite of the admin panel (`client/src/admin`), talking to the same backend (`server/`).

## Run it

```bash
cd mobile
npm start        # Expo dev server — scan the QR with Expo Go, or press a/i for emulator
npm run android
npm run ios
```

By default the app talks to `https://skyntrixtechnologies.onrender.com/api`. To point at a different backend
(e.g. a local server), set `EXPO_PUBLIC_API_URL` before starting:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.50:5000/api npm start
```

(Use your machine's LAN IP, not `localhost` — a physical phone/emulator can't reach your host's `localhost`.)

## What's implemented

Every module in the web admin panel now has a mobile counterpart:

- **Auth**: login, session restore, logout — JWT stored in `expo-secure-store` (`src/context/AuthContext.js`).
- **Dashboard**: stat cards + recent activity, pull-to-refresh (`src/screens/DashboardScreen.js`).
- **Generic CRUD** (mirrors `CrudPage.jsx` + `crud.factory.js`): Services, Portfolio, Team, Testimonials, Blog —
  list, search, paginate, create/edit with image upload, delete, cycle status (`src/screens/crud/`).
- **Leads**: list, search, paginate, convert-to-lead-contact, and a detail screen with status updates + activity timeline
  (`src/screens/leads/`).
- **Lead Contacts**: list, create/edit, send/resend WhatsApp, activity history (`src/screens/lead-contacts/`).
- **Requirements**: the full structured project-brief form — client details, project details, feature toggles,
  technical requirements, budget/timeline, additional notes — plus status changes (`src/screens/requirements/`).
  The web app's nested "Pages & Sections" sitemap builder is not ported; everything else is.
- **Pipeline**: both boards from the web app — Sales Pipeline (Lead Contacts, read + tap-through) and Lead Pipeline
  (16-stage board). Moving a lead between stages is tap-to-pick-a-stage rather than drag-and-drop — more reliable
  on a touchscreen than dragging a card across a horizontally-scrolling board (`src/screens/pipeline/`).
- **Quotations**: list, create (client/project details, line items, GST, validity), detail with approve/reject/
  send/download/delete, and "Create Invoice" once accepted (`src/screens/quotations/`).
- **Invoices**: list, create (type, items, discount/tax, quotation prefill), detail with record payment, mark paid,
  cancel, duplicate, generate receipt, send, download (`src/screens/invoices/`).
- **Receipts**: list, detail, download, regenerate, resend. No edit/delete — matches the backend, which doesn't
  expose those either (`src/screens/receipts/`).
- **Settings**: company/social/SEO/footer/analytics fields, logo uploads, the "publish to website" switch —
  gated to admin/super-admin with `update` permission (`src/screens/SettingsScreen.js`).
- **Admins**: list, create/edit, activate/deactivate, delete — super-admin only (`src/screens/admins/`).
- **Careers** and **Newsletter**: read/search/paginate/status-cycle/delete (`src/screens/careers`, `src/screens/newsletter`).

PDF "download" everywhere opens the file in the system browser (`Linking.openURL`, `src/utils/pdf.js`) rather than
an in-app viewer — no PDF/print/share library is installed. Quotation and receipt detail responses now include a
short-lived signed `downloadUrl` (server/utils/documentAccess.js) since the system browser can't carry the app's
auth header; invoices reuse their existing public share-token endpoint the same way.

`src/utils/permissions.js`'s `can()`/`isSuperAdmin()` mirror the server's own permission check — Settings and
Admins are the first screens to gate UI by role/permission.

## Structure

```
src/
  api/client.js          axios instance, same interceptor behavior as client/src/admin/api.js
  config/env.js           API_URL (override via EXPO_PUBLIC_API_URL)
  context/                AuthContext, ToastContext
  theme/colors.js          mirrors client/tailwind.config.js
  components/              shared UI (Ui.js, Screen.js, ComingSoon.js)
  navigation/              RootNavigator -> AppDrawer -> per-module stacks
  screens/                 one folder per module
  utils/pipeline.js        lead stage labels (ported from client/src/admin/utils/pipeline.js)
  utils/permissions.js     can()/isSuperAdmin() — mirrors server's enforcePermissions.middleware.js
  utils/pdf.js             open a document's PDF via the system browser (signed links, no PDF lib installed)
```
