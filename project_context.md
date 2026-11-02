# AcademiaX Project Context

This document describes the implementation currently present in the repository. Source code and configuration are authoritative if this document becomes stale. Update this file when a significant architecture, route, data-contract, or persistence change is made.

## 1. Project overview

- Product: AcademiaX
- Type: React single-page course-management and e-learning application
- Repository root: `course_management_system_react`
- Frontend: `academiax-frontend`
- Backend API: `backend` (Node.js/CommonJS/Express)
- Mock data API: `mock-api` (json-server)
- Current maturity: coursework/prototype application using a hybrid backend architecture
- Languages: JavaScript, JSX, and CommonJS JavaScript
- UI library: Chakra UI
- Frontend build tool: Vite

The application has two role-oriented experiences:

1. Students can browse courses, enroll, view learning content, submit assignments, read notifications, and view certificates.
2. Admin/faculty users can view dashboard metrics, manage courses, inspect rosters, and review or grade assignments.

## 2. Repository layout

```text
course_management_system_react/
├── project_context.md
├── academiax-frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── public/
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── theme.js
│       ├── assets/
│       ├── components/
│       ├── context/
│       ├── pages/
│       └── services/
│           ├── api.js
│           └── apiClient.js
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── config/
│   ├── controllers/
│   │   ├── authController.js
│   │   └── courseController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── authValidation.js
│   │   ├── courseValidation.js
│   │   ├── errorMiddleware.js
│   │   ├── notFoundMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── Course.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── courseRoutes.js
│   ├── scripts/
│   │   └── createAdmin.js
│   └── services/
│       ├── authService.js
│       └── courseService.js
└── mock-api/
    ├── db.json
    └── package.json
```

The backend uses MongoDB models. There are no active in-memory `data/courses.js` or `data/students.js` stores in the current implementation.

## 3. Technology and commands

### Frontend dependencies

- React `19.2.8`
- Vite `8.3.0`
- React Router DOM `7.18.4`
- Chakra UI `2.8.2`
- Axios `1.20.0`

Run from `academiax-frontend`:

```powershell
npm run dev       # Start the Vite development server
npm run build     # Create a production build
npm run lint      # Run ESLint
npm run preview   # Preview a production build
```

### Backend dependencies

- Express
- Mongoose
- Cors
- Dotenv
- Morgan
- Bcryptjs
- Jsonwebtoken

Run from `backend`:

```powershell
npm start         # Start server.js
npm run dev       # Start server.js with Nodemon
```

The backend listens on port `5005`.

The backend requires environment configuration for MongoDB and JWT signing. The supported variable names are:

```text
MONGO_URI
JWT_SECRET
JWT_EXPIRES_IN
FACULTY_SECRET
ADMIN_EMAIL
ADMIN_PASSWORD
```

Do not commit the values of these variables.

### Mock API

Run from `mock-api`:

```powershell
npm start
```

The package script currently starts json-server on port `5002`:

```text
json-server --watch db.json --port 5002
```

However, the frontend client is configured for port `5000`. To use the mock API without changing application code, start it explicitly on port `5000`:

```powershell
npx json-server --watch db.json --port 5000
```

This port mismatch is a current configuration inconsistency.

## 4. API boundaries and persistence

The frontend uses two independent Axios clients:

### Express client

[apiClient.js](academiax-frontend/src/services/apiClient.js) is configured for:

```text
http://localhost:5005/api/v1
```

It is used by:

- `AuthContext`
- `CourseContext`

The request interceptor attaches the JWT stored in `localStorage.token` as a Bearer token.

The Express backend persists users and courses in MongoDB through Mongoose:

- `User` model: `backend/models/User.js`
- `Course` model: `backend/models/Course.js`
- `Enrollment` model: `backend/models/Enrollment.js`
- `LearningProgress` model: `backend/models/LearningProgress.js`

### json-server client

[api.js](academiax-frontend/src/services/api.js) is configured for:

```text
http://localhost:5000
```

It is used by:

- `EnrollmentContext`
- `SubmissionContext`
- `NotificationContext`
- Some dashboard and roster page operations

Enrollment, submission, notification, and related mock data are persisted in `mock-api/db.json`.

The mock database contains legacy course records using both `courseName` and `title`. Express course records use the Mongoose `title` field.

## 5. Express API

### Health and root endpoints

```text
GET    /
GET    /api/health
```

### Authentication endpoints

```text
POST   /api/v1/auth/register
POST   /api/v1/auth/login
```

Registration hashes passwords with bcryptjs and creates a MongoDB user. The backend assigns:

- `faculty` when the submitted `facultyKey` matches `FACULTY_SECRET`
- `student` otherwise

The user schema supports `student`, `faculty`, and `admin` roles.

Login verifies the password and returns a JWT containing the user email, role, and MongoDB user ID.

### Course endpoints

```text
GET    /api/v1/courses
GET    /api/v1/courses/:id
POST   /api/v1/courses
PUT    /api/v1/courses/:id
DELETE /api/v1/courses/:id
```

Course reads are public. Course creation, updates, and deletion require:

1. A valid JWT.
2. An `admin` or `faculty` role in the JWT.

The course model requires:

- `title`
- `description`
- `instructor`
- `category`

### Enrollment and learning progress endpoints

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

Student enrollment responses contain populated `course` documents and use
MongoDB `_id` values. Faculty and administrators can inspect course rosters
through the authenticated enrollment and progress query endpoints.

## 6. Frontend runtime architecture

The provider tree is defined in `academiax-frontend/src/main.jsx`:

```text
ChakraProvider
└── BrowserRouter
    └── AuthProvider         <-- Express apiClient.js
        └── CourseProvider   <-- Express apiClient.js
            └── EnrollmentProvider   <-- json-server api.js
                └── SubmissionProvider
                    └── NotificationProvider
                        └── App
```

The main route definitions are in `academiax-frontend/src/App.jsx`.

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

### Student-protected routes

```text
/dashboard
/enrollment-success
/learning/:courseId
/materials
/learning/:courseId/video/:moduleId
/my-courses
/assignments
/notifications
/certificate/:courseId
```

### Admin-protected routes

```text
/admin/dashboard
/admin/courses
/admin/courses/new
/admin/courses/:id/edit
/admin/courses/:id/roster
/admin/assignments
```

`ProtectedRoute.jsx` enforces the required role in the frontend and redirects unauthenticated or incorrectly scoped users.

## 7. Authentication and authorization

`AuthContext.jsx`:

- Restores the user and JWT from local storage.
- Logs in through Express `/auth/login`.
- Stores the returned JWT in `localStorage.token`.
- Stores the returned user in `localStorage.user`.
- Registers users through Express `/auth/register`.
- Clears both values on logout.

The frontend admin login page calls the same login function as student login. The backend role in the returned JWT and user object determines access.

The backend independently enforces course mutation authorization through:

- `authMiddleware.js`: verifies the Bearer JWT.
- `roleMiddleware.js`: permits only the roles specified by the route.

The admin registration page performs client-side email and invite-code checks, but submits `role: 'admin'`. The backend registration controller does not use a submitted role; it derives the role from `facultyKey` and otherwise defaults to `student`. Admin accounts can also be created by `backend/scripts/createAdmin.js`.

## 8. Page and component responsibilities

### Context and service files

- `AuthContext.jsx`: Express registration, login, logout, and local-session restoration.
- `CourseContext.jsx`: Express course listing and CRUD operations.
- `EnrollmentContext.jsx`: Express enrollment retrieval/creation and Express learning-progress synchronization.
- `SubmissionContext.jsx`: json-server assignment submission retrieval and grading updates.
- `NotificationContext.jsx`: json-server notification retrieval and read-status updates.
- `apiClient.js`: Express API client with JWT request interceptor.
- `api.js`: json-server API client and mock authentication helpers.

### Student pages

- `Home.jsx`: landing page.
- `Login.jsx` and `Register.jsx`: student authentication flows.
- `Dashboard.jsx`: student overview.
- `Courses.jsx`: course catalog backed by Express.
- `CourseDetails.jsx`: course details and Express enrollment.
- `CourseContent.jsx`, `CourseMaterials.jsx`, and `VideoPlayer.jsx`: learning content.
- `MyCourses.jsx`: enrolled courses.
- `Assignments.jsx`: student assignments and submissions.
- `Notifications.jsx`: student notifications.
- `Certificate.jsx`: course completion certificate.

### Admin/faculty pages

- `AdminLogin.jsx` and `AdminRegister.jsx`: faculty/admin authentication screens.
- `AdminDashboard.jsx`: combines Express course data with json-server enrollment and submission data.
- `AdminCourses.jsx`: Express-backed course list and deletion.
- `CourseForm.jsx`: Express-backed course creation and editing.
- `CourseRoster.jsx`: Express enrollment and learning-progress roster operations.
- `AdminAssignments.jsx`: json-server submission review and grading.

## 9. Current limitations and inconsistencies

- **Hybrid persistence:** Users, courses, enrollments, and learning progress use MongoDB, while submissions and notifications still use json-server.
- **Mock API port mismatch:** `mock-api/package.json` starts json-server on port `5002`, while `api.js` expects port `5000`. The mock server must be started explicitly on `5000` unless the package script is changed.
- **Mixed course schemas in mock data:** `mock-api/db.json` contains both `courseName` and `title` records, while Express courses use `title`.
- **Registration role behavior:** The backend ignores a submitted `role` and assigns `faculty` only when `facultyKey` matches `FACULTY_SECRET`; otherwise it assigns `student`.
- **No enrollment/course foreign-key enforcement:** Enrollments are stored in json-server and refer to course IDs across the separate MongoDB and json-server systems.
- **Remaining mock persistence:** The Express API does not currently expose submission, notification, or certificate persistence; those existing frontend features remain backed by json-server or local rendering.
- **Frontend and backend authorization are separate layers:** The frontend protects navigation, while Express protects course mutation endpoints. Both are required for the intended UX and API behavior.
- **Environment loading requirement:** The backend depends on MongoDB and JWT environment configuration. Local startup requires a functioning MongoDB instance and valid environment variables.

## 10. Definition of done

For a normal feature or bug fix:

- Change the owning component, context, service, controller, route, model, or middleware.
- Use `apiClient.js` and the Express API for authentication and course behavior.
- Use `apiClient.js` and Express/MongoDB for enrollment and learning progress.
- Use `api.js` and json-server for submissions, notifications, and existing mock-data behavior.
- Preserve the current role and route protections.
- Run `npm run lint` and `npm run build` from `academiax-frontend` when frontend code changes.
- Check API-dependent behavior with MongoDB, Express on `5005`, and json-server on `5000` when the affected feature requires them.
- Update this document when architecture, routes, data contracts, persistence, ports, or required environment variables change.
