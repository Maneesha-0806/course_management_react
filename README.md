# AcademiaX Course Management

AcademiaX is a React/Vite frontend with an Express, MongoDB, JWT, and Socket.IO backend. It supports student and faculty/admin accounts, course catalog and enrollment, learning progress, assignments and grading, notifications, and direct messages.

## Local development

Requirements: Node.js 20.19+ or 22.12+, npm, and MongoDB. For testing transactional student deletion, use MongoDB Atlas or a local replica set (a standalone MongoDB server does not support transactions).

1. Copy `backend/.env.example` to `backend/.env`. Replace every placeholder with a unique, strong value. At minimum configure `MONGO_URI`, `JWT_SECRET`, and `FACULTY_SECRET`.
2. Start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. Configure `academiax-frontend/.env` from `.env.example` and start the frontend in a second terminal:

   ```powershell
   cd academiax-frontend
   npm install
   npm run dev
   ```

The API listens on `http://localhost:5005`; versioned endpoints use `/api/v1`. The frontend runs at `http://localhost:5173`. Check `http://localhost:5005/api/health` before opening the app.

## First administrator account

Set `ADMIN_EMAIL` and a unique `ADMIN_PASSWORD` of at least 12 characters in the backend environment, then run this once against the intended database:

```powershell
cd backend
npm run create:admin
```

The script refuses to overwrite an existing account. Do not expose administrator credentials or `FACULTY_SECRET` in frontend variables, source code, screenshots, or version control. Faculty registration checks the secret and institution email on the server; a bad invite code is rejected.

## Verification

Use the step-by-step local and production smoke-test list in [docs/verification.md](./docs/verification.md). It covers student/admin flows, API access controls, MongoDB persistence, transactions, realtime messaging, direct-route refreshes, and deployment checks.

## Deployment handoff (Vercel + Render or equivalent)

This repository is prepared for deployment, but has **not** been deployed or verified against your provider accounts. Configure these values in provider dashboards; never commit production `.env` files.

### Backend service

- Deploy `backend/` as a Node web service. Use `npm install` to install dependencies and `npm start` to start the service. The host-provided `PORT` is used.
- Configure:
  - `NODE_ENV=production`
  - `MONGO_URI` — production Atlas connection string; restrict its database user/network access.
  - `JWT_SECRET` — long, random, private signing secret.
  - `JWT_EXPIRES_IN=1h` (or your chosen lifetime).
  - `FACULTY_SECRET` — a separate, long, random invite secret.
  - `CLIENT_URL` — exact HTTPS frontend origin, such as `https://your-app.vercel.app`; comma-separate any additional trusted origins.
  - `ADMIN_EMAIL` and `ADMIN_PASSWORD` only when running the one-time admin creation script.
- Create the initial admin against the production database through the provider shell or a trusted local machine with those environment variables. Do not create it by exposing credentials in a browser request.
- Confirm `https://<backend-host>/api/health` returns HTTP 200 and verify the backend logs show a successful MongoDB connection before accepting traffic.

### Frontend on Vercel

- Set the project root to `academiax-frontend/`, build command to `npm run build`, and output directory to `dist`.
- Set build-time environment variables:
  - `VITE_API_URL=https://<backend-host>` (origin only; the app adds `/api/v1`).
  - `VITE_SOCKET_URL=https://<backend-host>` (origin only).
- Add the exact Vercel HTTPS origin to backend `CLIENT_URL`. Rebuild/redeploy the frontend after changing `VITE_*` values.
- `academiax-frontend/vercel.json` rewrites browser routes to `index.html`; test refreshes on a nested route after deployment.

### Before public launch

- Use the checklist in [docs/verification.md](./docs/verification.md) against the production URLs, with test accounts and non-sensitive data.
- Confirm Atlas transactions work by testing an admin student deletion with dependent records, then verify every dependent record is removed.
- Rotate any secret that was ever committed, shared, or used as a placeholder. Store provider secrets only in the provider's secret manager.
- Establish backups, retention, alerting, and a rollback plan for the production database and service.
- Note that the current per-socket message rate limit is local to one Socket.IO connection and is not shared across tabs or backend instances.

## Current feature limits

- Video playback is simulated; persistent course video/module uploads are not implemented.
- Course materials are placeholder entries without downloadable files.
- Password reset is unavailable until reset tokens and an email delivery provider are configured. The UI explicitly reports this instead of pretending an email was sent or a password changed.

See [docs/database-schema.md](./docs/database-schema.md) for the MongoDB relationship diagram, validation, indexes, and transaction behavior.
