# AcademiaX Project Context

This document describes the implementation currently present in the repository. Source code and configuration are authoritative if this document becomes stale. Update this file when a significant architecture, route, data-contract, persistence, port, or environment change is made.

## 1. Project overview

- Product: AcademiaX
- Type: React single-page course-management and e-learning application
- Repository root: `course_management_system_react`
- Frontend: `academiax-frontend`
- Backend API: `backend` (Node.js/CommonJS/Express)
- Legacy submission archive: `mock-api/db.json` (migration source only)
- Database: MongoDB through Mongoose
- UI library: Chakra UI
- Frontend build tool: Vite
- Realtime transport: Socket.IO

Students can browse courses, enroll, view learning content, update progress, submit assignments, read notifications, and view certificates. Administrators and faculty can manage courses, inspect enrollments and progress, and review assignments.

## 2. Repository layout

```text
course_management_system_react/
├── project_context.md
├── README.md
├── docs/
│   └── database-schema.md
├── task.pdf
├── academiax-frontend/
│   ├── package.json
│   ├── .env.example
│   ├── vercel.json
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── components/
│       │   ├── Chat.jsx
│       │   ├── MyLearningProgress.jsx
│       │   └── ProtectedRoute.jsx
│       ├── context/
│       │   ├── AuthContext.jsx
│       │   ├── CourseContext.jsx
│       │   ├── EnrollmentContext.jsx
│       │   ├── NotificationContext.jsx
│       │   └── SubmissionContext.jsx
│       ├── pages/
│       └── services/
│           ├── apiClient.js
│           └── socketClient.js
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── socket.js
│   ├── scripts/
│   │   ├── importLegacySubmissions.js
│   │   └── linkCourseInstructors.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
└── mock-api/
    └── db.json
```

The old `backend/services/authService.js` and `backend/services/courseService.js` files were removed because they referenced deleted in-memory data modules. The active backend uses controllers, routes, middleware, and Mongoose models.

## 3. Technology and commands

### Frontend

- React `19.2.8`
- Vite `8.3.0`
- React Router DOM `7.18.4`
- Chakra UI `2.8.2`
- Axios `1.20.0`
- Socket.IO client

Run from `academiax-frontend`:

```powershell
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

### Backend

- Express
- Mongoose
- Cors
- Dotenv
- Morgan
- Helmet
- Express rate limit
- Express validator
- Bcryptjs
- Jsonwebtoken
- Socket.IO

Run from `backend`:

```powershell
npm install
npm start
npm run dev
```

The backend uses `process.env.PORT` when provided and otherwise defaults to port `5005`. It loads configuration from `backend/.env`; use [backend/.env.example](backend/.env.example) as the template. The backend exposes `/api/health`.

Important backend variables:

```text
PORT
NODE_ENV
CLIENT_URL
MONGO_URI
JWT_SECRET
JWT_EXPIRES_IN
FACULTY_SECRET
ADMIN_EMAIL
ADMIN_PASSWORD
```

`CLIENT_URL` may contain a comma-separated list of allowed frontend origins. Secret values must not be committed.

### Legacy submission archive

`mock-api/db.json` is retained as a read-only source for the optional legacy submission import script. The json-server package and frontend mock client were removed after all runtime references were migrated to Express/MongoDB.

## 4. Runtime architecture and persistence

The application has two frontend clients:

### Express client

[apiClient.js](academiax-frontend/src/services/apiClient.js) uses:

```text
${VITE_API_URL || "http://localhost:5005"}/api/v1
```

It attaches `localStorage.token` as a Bearer token. It is used by authentication, courses, enrollments, learning progress, profiles, notifications, messages, and administrative pages.

### Socket.IO client

[socketClient.js](academiax-frontend/src/services/socketClient.js) connects to:

```text
${VITE_SOCKET_URL || "http://localhost:5005"}
```

It sends the JWT in the Socket.IO handshake. [Chat.jsx](academiax-frontend/src/components/Chat.jsx) uses Socket.IO for live messages, while [NotificationContext.jsx](academiax-frontend/src/context/NotificationContext.jsx) listens for live notification events.

### MongoDB models

- [User.js](backend/models/User.js): students, faculty, and administrators; passwords are hashed and excluded from normal queries.
- [Course.js](backend/models/Course.js): course catalog records.
- [Enrollment.js](backend/models/Enrollment.js): student/course relationships with `active`, `completed`, and `withdrawn` status.
- [LearningProgress.js](backend/models/LearningProgress.js): completed lessons and percentage progress.
- [Submission.js](backend/models/Submission.js): assignment submissions, grades, feedback, and grader references.
- [Message.js](backend/models/Message.js): persisted sender/recipient messages.
- [Notification.js](backend/models/Notification.js): persisted user notifications and read timestamps.

Schema details are documented in [docs/database-schema.md](docs/database-schema.md).

### Legacy json-server boundary

Assignment submissions are persisted by the MongoDB Submission model and Express `/api/v1/submissions` routes. The optional `backend/scripts/importLegacySubmissions.js` script imports only safely matched records from the old `mock-api/db.json` file and reports unmatched records. Certificate display is currently frontend-driven. No new feature should add json-server persistence.

## 5. Express API

### Health and root

```text
GET    /
GET    /api/health
```

### Authentication

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
```

Registration validates name, email, department, and a 12–72 character password. Passwords are hashed with bcrypt. A matching `facultyKey` creates a faculty account; otherwise registration creates a student account. Administrative accounts are created through the admin setup flow/script rather than by trusting a submitted role.

Login returns a JWT containing the user identity and role. The frontend stores the JWT and user record in `localStorage`.

### Courses

```text
GET    /api/v1/courses
GET    /api/v1/courses/:id
POST   /api/v1/courses
PUT    /api/v1/courses/:id
DELETE /api/v1/courses/:id
```

Course reads are public. Course writes require a valid JWT and an `admin` or `faculty` role. POST and PUT requests pass through course validation middleware. Courses retain the instructor display name and may reference the owning faculty account through `instructorUser`.

### Students and profiles

```text
GET    /api/v1/students
GET    /api/v1/students/:id
POST   /api/v1/students
PUT    /api/v1/students/:id
DELETE /api/v1/students/:id

GET    /api/v1/profile
PUT    /api/v1/profile
```

Student CRUD is admin-only. Profile read/update is authenticated and uses the identity in the JWT.

### Enrollments and learning progress

```text
POST   /api/v1/enrollments
GET    /api/v1/enrollments/my-courses
DELETE /api/v1/enrollments/:courseId
GET    /api/v1/enrollments?courseId=:courseId
DELETE /api/v1/enrollments/admin/:enrollmentId

PUT    /api/v1/progress
GET    /api/v1/progress/my-progress
GET    /api/v1/progress?courseId=:courseId
```

Students can enroll, view their populated course enrollments, withdraw, and update progress. Withdrawal changes the enrollment to `withdrawn` so history is preserved; re-enrollment restores the existing record. Faculty and administrators can inspect rosters and progress.

### Submissions

```text
GET    /api/v1/submissions
GET    /api/v1/submissions/my-submissions
POST   /api/v1/submissions
PATCH  /api/v1/submissions/:id/grade
```

Students can submit assignments only for courses in which they have an active or completed enrollment. Students can view their own submissions. Administrators can review and grade all submissions. Faculty can review and grade only submissions whose course has `instructorUser` set to their authenticated account. Grading creates a persistent notification for the student.

### Messages and notifications

```text
GET    /api/v1/messages/:userId
GET    /api/v1/notifications
PATCH  /api/v1/notifications/:id/read
```

These endpoints require authentication. Socket.IO provides:

- `message:send` from an authenticated client.
- `message:received` to the recipient.
- `notification:received` to the recipient.

The server authenticates Socket.IO connections with the JWT and persists messages and notifications in MongoDB.

## 6. Frontend provider tree and routes

The provider tree is defined in [main.jsx](academiax-frontend/src/main.jsx):

```text
ChakraProvider
└── BrowserRouter
    └── AuthProvider
        └── CourseProvider
            └── EnrollmentProvider
                └── SubmissionProvider
                    └── NotificationProvider
                        └── App
```

### Public routes

```text
/
/login
/register
/courses
/courses/:id
/forgot-password
/reset-password
/admin/login
/admin/register
```

### Protected student routes

```text
/dashboard
/enrollment-success
/learning/:courseId
/materials
/learning/:courseId/video/:moduleId
/my-courses
/progress
/assignments
/notifications
/certificate/:courseId
```

### Protected authenticated chat route

```text
/chat
```

### Protected administrator routes

```text
/admin/dashboard
/admin/courses
/admin/courses/new
/admin/courses/:id/edit
/admin/courses/:id/roster
/admin/assignments
```

[ProtectedRoute.jsx](academiax-frontend/src/components/ProtectedRoute.jsx) enforces frontend navigation scope. The backend independently enforces authentication and roles.

## 7. Security and reliability

- JWT middleware rejects missing, invalid, and expired tokens.
- Role middleware restricts protected resources.
- Registration and student mutations use request validation.
- Login attempts are rate limited.
- Helmet adds security headers.
- CORS uses the configured allowlist.
- Morgan uses development logging locally and combined logging in production.
- Centralized not-found and error middleware handle API failures.
- Process-level handlers log unhandled promise rejections and uncaught exceptions.
- SIGINT/SIGTERM handlers close MongoDB and the HTTP server gracefully.

The backend ignores `.env` and dependency directories through [backend/.gitignore](backend/.gitignore). Do not expose credentials in source, logs, screenshots, or documentation.

## 8. Current limitations

- Certificate output is currently rendered by the frontend and has no dedicated persistence API.
- Production deployment, hosted MongoDB, and live multi-user Socket.IO testing require external hosting configuration.
- Existing courses must be linked to a unique faculty account before that faculty member can review their submissions. Run `npm run link:course-instructors` and review skipped records.
- The frontend production bundle currently emits a large-chunk warning; the build still succeeds.
- `mock-api/db.json` may be removed after the legacy import has been reviewed and any required unmatched records have been handled.

## 9. Definition of done

For a normal feature or bug fix:

- Update the owning component, context, service, controller, route, model, or middleware.
- Use `apiClient.js` and the Express API for authentication, courses, enrollments, progress, profiles, notifications, and messages.
- Use `socketClient.js` for realtime messaging and notification delivery.
- Preserve frontend role protection and backend authorization.
- Keep secrets in environment files; update `.env.example` when a required variable changes.
- Run `npm run lint` and `npm run build` from `academiax-frontend` when frontend code changes.
- Run backend syntax and route-loading checks when backend code changes.
- Check API-dependent behavior with MongoDB and Express on the configured backend port.
- Run `npm run import:submissions` from `backend` only after confirming MongoDB is connected and reviewing the script output.
- Update this document when architecture, routes, data contracts, persistence, ports, or required environment variables change.
