# Database schema

The backend uses MongoDB and Mongoose. Students, faculty, and administrators share the `User` collection; `role` distinguishes account permissions.

## Relationships

```mermaid
erDiagram
    USER ||--o{ ENROLLMENT : enrolls
    COURSE ||--o{ ENROLLMENT : has
    USER ||--o{ LEARNING_PROGRESS : tracks
    COURSE ||--o{ LEARNING_PROGRESS : measures
    USER ||--o{ SUBMISSION : submits
    COURSE ||--o{ SUBMISSION : receives
    USER ||--o{ MESSAGE : sends
    USER ||--o{ MESSAGE : receives
    USER ||--o{ NOTIFICATION : receives
    USER o|--o{ COURSE : teaches

    USER {
        ObjectId _id
        string name
        string email UK
        string password
        string department
        string role
        Date createdAt
        Date updatedAt
    }
    COURSE {
        ObjectId _id
        string title
        string description
        string instructor
        ObjectId instructorUser FK
        string category
        string status
        Date createdAt
        Date updatedAt
    }
    ENROLLMENT {
        ObjectId _id
        ObjectId student FK
        ObjectId course FK
        Date enrolledAt
        string status
        Date createdAt
        Date updatedAt
    }
    LEARNING_PROGRESS {
        ObjectId _id
        ObjectId student FK
        ObjectId course FK
        number completedLessons
        number totalLessons
        number progressPercentage
        Date lastAccessedAt
        Date createdAt
        Date updatedAt
    }
    SUBMISSION {
        ObjectId _id
        ObjectId student FK
        ObjectId course FK
        string assignmentTitle
        string content
        string status
        string grade
        string feedback
        ObjectId gradedBy FK
        Date gradedAt
        Date createdAt
        Date updatedAt
    }
    MESSAGE {
        ObjectId _id
        ObjectId sender FK
        ObjectId recipient FK
        string content
        Date readAt
        Date createdAt
        Date updatedAt
    }
    NOTIFICATION {
        ObjectId _id
        ObjectId user FK
        string message
        string type
        Date readAt
        Date createdAt
        Date updatedAt
    }
```

## Collections, validation, and indexes

| Collection | Fields and constraints | Indexes |
|---|---|---|
| `User` | `name` required; `email` required, lowercased, trimmed, unique; `password` required and excluded from normal queries; `role` is `student`, `faculty`, or `admin`; optional `department`. Passwords are bcrypt-hashed. | Unique `email` |
| `Course` | Required `title` (200 chars), `description` (5,000 chars), `instructor` (200 chars), and `category` (100 chars); `status` is `Active` or `Draft`, defaulting to `Active`; optional `instructorUser` references a faculty `User`. | `instructorUser` |
| `Enrollment` | Required `student` and `course` references; `enrolledAt`; status is `active`, `completed`, or `withdrawn`. A withdrawn enrollment can be reactivated rather than duplicated. | Unique compound `(student, course)` |
| `LearningProgress` | Required student/course references; `completedLessons` is non-negative and cannot exceed `totalLessons`; `totalLessons` is at least 1; percentage is calculated and constrained to 0–100. | Unique compound `(student, course)` |
| `Submission` | Required student/course references, assignment title (200 chars), and content (10,000 chars); status is `Pending` or `Graded`; grade is limited to 50 chars, feedback to 5,000 chars; optional grader reference and grading date. | `(student, createdAt desc)`, `(course, createdAt desc)` |
| `Message` | Required sender/recipient references and message content (2,000 chars); optional read timestamp. | `(sender, recipient, createdAt desc)` |
| `Notification` | Required user reference and message (500 chars); type defaults to `system`; optional read timestamp. | `(user, createdAt desc)` |

Mongoose timestamps add `createdAt` and `updatedAt` to all collections. References are ObjectIds; MongoDB does not enforce foreign keys. Admin deletion of a student removes their enrollments, learning progress, submissions, sent/received messages, notifications, and account in one transaction. This endpoint requires a transaction-capable MongoDB deployment (for example, Atlas or a local replica set).

## Deliberate current limits

- Course module video content is currently simulated in the frontend; a persistent module/video asset collection and upload pipeline are not implemented.
- Course material entries are examples/placeholders and have no downloadable files attached.
- Password recovery is not implemented: there is no reset-token storage or email provider integration. The UI now states this instead of reporting a simulated success.
