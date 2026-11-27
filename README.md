# Course Management System

## Local development

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` and `JWT_SECRET`.
2. Install backend dependencies and start the API:

   ```powershell
   cd backend
   npm install
   npm run dev
   ```

3. Configure `academiax-frontend/.env` from `.env.example`, then start the frontend:

   ```powershell
   cd academiax-frontend
   npm install
   npm run dev
   ```

The API is available at `http://localhost:5005`, with the versioned API under `/api/v1`. The frontend defaults to `http://localhost:5173`.

## Main API areas

- `/api/v1/auth` — registration and login
- `/api/v1/courses` — course CRUD
- `/api/v1/students` — admin student CRUD
- `/api/v1/profile` — authenticated profile read/update
- `/api/v1/enrollments` — enrollment and roster operations
- `/api/v1/progress` — learning progress
- `/api/v1/messages` — authenticated conversation history
- `/api/v1/notifications` — authenticated notification history/read state
- `/api/v1/submissions` — student submission and admin/faculty grading APIs

Legacy submissions can be imported from `mock-api/db.json` with:

```powershell
cd backend
npm run import:submissions
```

The importer skips records whose student or course cannot be matched safely and prints those records for review.

Existing courses can be linked to uniquely matching faculty users with:

```powershell
cd backend
npm run link:course-instructors
```

Faculty can review and grade submissions only for courses linked to their account. Administrators can review and grade all submissions.

## Deployment

Set `PORT`, `CLIENT_URL`, `MONGO_URI`, `JWT_SECRET`, and `VITE_API_URL` in the hosting provider. The frontend includes a Vercel rewrite so browser refreshes work on client-side routes. The backend accepts the platform-provided `PORT` value and exposes `/api/health`.
