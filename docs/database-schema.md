# Database schema

The backend uses MongoDB through Mongoose.

## User

Stores students, faculty, and administrators. Passwords are hashed and excluded from normal queries.

## Course

Stores title, description, instructor display name, optional `instructorUser` faculty reference, category, and timestamps. The reference is used for faculty ownership authorization. The backfill script reports courses that cannot be matched uniquely.

## Enrollment

References one User and one Course. The `(student, course)` pair is unique. Enrollment status is `active`, `completed`, or `withdrawn`; withdrawal preserves history.

## LearningProgress

References a student and course and stores completed lessons, total lessons, percentage, and timestamps.

## Submission

References a student and course and stores assignment title, submitted content, status, grade, feedback, grader, and timestamps. Students can create and view their own submissions; administrators and faculty can grade them.

## Message

Stores sender, recipient, message content, read timestamp, and timestamps. Messages are delivered through Socket.IO and persisted in MongoDB.

## Notification

Stores the recipient, message, type, read timestamp, and timestamps. Notifications are delivered through Socket.IO and can be retrieved through the authenticated notifications API.
