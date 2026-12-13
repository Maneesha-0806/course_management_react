# AcademiaX — Course Management & E-Learning System

AcademiaX is a full-stack React and Node.js course-management and e-learning application. Students can browse courses, enroll, track learning progress, submit assignments, view certificates, and communicate in real time. Faculty and administrators can manage courses, inspect rosters and progress, and grade submissions.

## Live Deployment

AcademiaX is deployed and live in production:

* **Frontend (Vercel):** [https://course-management-react-seven.vercel.app](https://course-management-react-seven.vercel.app)
* **Backend API (Railway):** [https://coursemanagementreact-production.up.railway.app](https://coursemanagementreact-production.up.railway.app)
* **API Health Check:** [https://coursemanagementreact-production.up.railway.app/api/health](https://coursemanagementreact-production.up.railway.app/api/health)
* **Database:** MongoDB Atlas (M0 Free Tier Replica Set)

## Tech Stack

### Frontend (`academiax-frontend`)

* **Framework:** React 19, Vite 8, React Router DOM 7
* **Styling:** Native CSS (no UI framework dependencies)
* **Networking & Realtime:** Axios, Socket.IO Client

### Backend (`backend`)

* **Runtime & Framework:** Node.js (CommonJS), Express
* **Database:** MongoDB with Mongoose
* **Authentication & Security:** JWT (HS256), bcryptjs, Helmet, CORS, express-rate-limit, express-validator, Morgan
* **Realtime:** Socket.IO

## Features

* **Role-Based Access Control:** Separate workflows and backend authorization for `student`, `faculty`, and `admin` roles.
* **Authentication & Profiles:** Registration with password hashing (12–72 characters), invite-code-gated faculty registration (`@academiax.edu`), JWT login with rate limiting, and authenticated profile management.
* **Course Management:** Public course catalog and details; faculty/admin course creation, editing, status management (`Active` / `Draft`), and ownership enforcement.
* **Enrollments & Learning Progress:** Student enrollment, withdrawal (preserving history), re-enrollment, lesson progress tracking, and automatic completion status at 100%.
* **Assignments & Grading:** Enrolled students can submit assignments; owning faculty and admins can review and grade submissions, automatically triggering student notifications.
* **Real-Time Chat & Notifications:** Authenticated Socket.IO messaging with contact scoping (classmates, course instructors, and admins) and persistent notifications.
* **Admin Student Management:** Admin-only student CRUD with transactional cascading deletion (requires a MongoDB replica set).

## Repository Structure

```text
course_management_system_react/
├── academiax-frontend/   # React + Vite SPA
├── backend/              # Express + Mongoose + Socket.IO API
├── docs/                 # Database schema & verification guides
├── mock-api/             # Read-only legacy submission archive
├── project_context.md    # Architecture and implementation reference
└── README.md
```

## Local Setup

### Prerequisites

* Node.js 20+ and npm
* MongoDB (local `localhost:27017` for general development, or a MongoDB replica set / Atlas cluster for transactional student deletion)

### 1. Backend Setup

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env` and configure the required variables:

```text
PORT=5005
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGO_URI=mongodb://127.0.0.1:27017/academiax
JWT_SECRET=<at-least-32-random-characters>
JWT_EXPIRES_IN=1h
FACULTY_SECRET=<your-faculty-invite-secret>
ADMIN_EMAIL=admin@academiax.edu
ADMIN_PASSWORD=<at-least-12-characters>
```

Create the initial administrator account and start the backend:

```powershell
npm run create:admin
npm run dev
```

Verify the API is running at `http://localhost:5005/api/health`.

### 2. Frontend Setup

Open a second terminal:

```powershell
cd academiax-frontend
npm install
npm run dev
```

The frontend runs at `http://localhost:5173` and connects to `http://localhost:5005` by default (configurable via `VITE_API_URL` and `VITE_SOCKET_URL` in `academiax-frontend/.env`).

## API Overview

* **Production Base URL:** `https://coursemanagementreact-production.up.railway.app/api/v1`
* **Local Base URL:** `http://localhost:5005/api/v1`

* **Health:** `GET /api/health`
* **Auth:** `POST /auth/register`, `POST /auth/login`
* **Profile:** `GET /profile`, `PUT /profile`
* **Students (Admin):** `GET /students`, `GET /students/:id`, `POST /students`, `PUT /students/:id`, `DELETE /students/:id`
* **Courses:** `GET /courses`, `GET /courses/:id`, `POST /courses`, `PUT /courses/:id`, `DELETE /courses/:id`
* **Enrollments:** `POST /enrollments`, `GET /enrollments/my-courses`, `DELETE /enrollments/:courseId`, `GET /enrollments`, `DELETE /enrollments/admin/:enrollmentId`
* **Progress:** `PUT /progress`, `GET /progress/my-progress`, `GET /progress`
* **Submissions:** `GET /submissions`, `GET /submissions/my-submissions`, `POST /submissions`, `PATCH /submissions/:id/grade`
* **Messages & Notifications:** `GET /messages/contacts`, `GET /messages/:userId`, `GET /notifications`, `PATCH /notifications/:id/read`

## Testing Summary

### Local Verification
* **Authentication & Authorization:** Verified student registration (`201`), duplicate email rejection (`409`), password length validation (`400`), role-injection protection, invalid faculty key rejection (`403`), login (`200` / `401`), NoSQL operator injection rejection (`400`), and JWT middleware enforcement (`401`).
* **Students & Profile:** Verified admin-only student listing/creation/updating, role scoping (`403` for student/faculty), profile updates, and password/email change protection (`403` without current password). Confirmed standalone MongoDB safely rejects transactional student deletion without partial deletes.
* **Courses:** Verified public catalog reads, course creation, `Draft` status persistence, and role/ownership checks.

### Production Verification (Vercel + Railway + MongoDB Atlas)
* **Backend Health & Database:** Confirmed `GET /api/health` returns `200 OK` on Railway and connects to MongoDB Atlas.
* **Frontend & CORS:** Confirmed Vercel frontend communicates with the Railway API without CORS errors and handles SPA routing cleanly.
* **User Flows:** Created production admin account in Atlas, verified live student registration, and confirmed the protected `/chat` route loads in production.

## Known Limitations

* Video playback and course-material downloads are currently placeholders.
* Certificate generation is frontend-driven with no dedicated persistence API.
* Password recovery endpoints and email delivery are not implemented.
* Login and Socket.IO rate limits are stored in memory per backend process.
* Deleting a course does not currently cascade-delete associated enrollments, progress, or submissions.