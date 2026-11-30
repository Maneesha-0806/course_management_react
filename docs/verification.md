# Verification checklist

Run the frontend and backend in separate terminals as described in the README. Use a disposable database and test accounts; do not use production personal data while checking locally. The repository has no automated API/integration test suite, so complete these manual acceptance checks before deployment.

## 1. Static checks

From `academiax-frontend/`:

```powershell
npm run lint
npm run build
```

From `backend/`:

```powershell
npm start
```

With the backend running, `http://localhost:5005/api/health` should return HTTP 200 and JSON with `"success": true`. Startup should fail with a clear error if `MONGO_URI` is missing or MongoDB cannot be reached; it should not report itself healthy while disconnected.

## 2. Authentication and permissions

1. Register a student with a unique email, department, and password of 12–72 characters. Log in and confirm the student dashboard loads after refresh.
2. Try a password shorter than 12 characters and an invalid email; the form/API should reject them.
3. Use `npm run create:admin` to create the first administrator, then log in through `/admin/login`.
4. Register a faculty user with an `@academiax.edu` address and the invite secret configured only in the backend. A wrong/missing invite secret must return HTTP 403 and must not silently create a student account. A non-institutional email with a correct invite must be rejected.
5. Open `/admin/dashboard` while logged out (redirect to login), and attempt `GET /api/v1/students` with a student token (HTTP 403). Confirm an unauthenticated protected API request returns HTTP 401.
6. Log out and confirm protected pages no longer render and stored authentication is cleared.

## 3. Courses, enrollment, and progress

1. As an administrator/faculty member, create a course with title, description, instructor, category, and status. Confirm it appears in the public catalog and the admin course list.
2. Try missing/blank required course fields and a status other than `Active` or `Draft`; the API should return HTTP 400. Edit a course and verify the changed values persist after reload.
3. As a student, enroll in a course. Confirm it appears under My Courses, and that course materials/learning routes reject non-enrolled students.
4. Confirm a student cannot access faculty/admin course management or roster APIs.
5. Mark learning progress and confirm the percentage is bounded to 0–100 and is still present after a reload. Note: course video playback is simulated and module/video uploads are not implemented.
6. Unenroll; confirm the course is removed from the student's active course list and the enrollment is withdrawn rather than silently duplicated on a later re-enrollment.

## 4. Assignments, notifications, and chat

1. Submit an assignment while enrolled. Confirm it appears in student history and the faculty/admin submissions list.
2. Grade it with a grade and feedback. Confirm the student sees both values and the status changes to `Graded`; try grading as a student and expect HTTP 403.
3. Log in as a second user. Send a message using that user's ID from the Chat page. Confirm the message is delivered live, stored in conversation history, and a notification appears. Reload both clients and verify history/read state persists.
4. Send an empty message, invalid recipient ID, or message longer than 2,000 characters; it must not be persisted. Exceeding the current limit should be rejected (10 messages per socket connection per minute).
5. Confirm notifications can be marked read and remain read after page reload.

## 5. Admin student deletion and database integrity

Use an Atlas database or a local MongoDB replica set; a standalone MongoDB instance cannot run this transaction.

1. Create a disposable student with at least one enrollment, progress record, submission, sent/received message, and notification.
2. Delete that student through the admin student API/UI.
3. Confirm the user and every associated record listed in [the schema documentation](./database-schema.md) are removed. A second delete should return HTTP 404. If any transaction step fails, confirm no partial deletion occurred.

## 6. Production checks

After configuring provider environment variables and deploying (see README):

- Verify backend health and MongoDB connection from the provider's public URL.
- Test student and faculty/admin login, role checks, course CRUD, enrollment, progress, grading, notifications, and chat over HTTPS/WSS.
- Confirm production CORS accepts the exact Vercel origin and rejects an unlisted origin.
- Refresh the browser on nested routes such as `/courses/<id>`, `/dashboard`, and `/admin/courses`; each should render rather than return a host 404.
- Check the browser console and provider logs for failed API/socket requests; verify no secrets or passwords are logged.
- Repeat the transactional student deletion test on a disposable production-like record and verify Atlas backup/restore procedures before real user data is used.

Do not treat deployment as complete until these provider-only checks have been performed. Password recovery and downloadable course files remain unavailable until their email and storage services are implemented.
