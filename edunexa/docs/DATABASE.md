# Database Design

**Database:** PostgreSQL  
**ORM:** Prisma 7 (`prisma/schema.prisma`)  
**Source of truth:** current Prisma schema and migrations.

## Domain entities

| Entity | Purpose | Key relationships/constraints |
| --- | --- | --- |
| `User` | Identity, role, and account profile | Unique email; role and optional requested role |
| `Account`, `Session`, `VerificationToken` | Auth.js provider accounts and session/verification records | Linked to `User` according to adapter schema |
| `Course` | Teacher-owned course and join code | Unique join code; teacher FK; nullable `archivedAt` preserves history while pausing new enrollment and edits |
| `Enrollment` | Student-course membership | Composite primary key `(studentId, courseId)` |
| `CourseModule` | Ordered course section | Unique `(courseId, position)` |
| `Lesson` | Ordered textual learning item and estimated duration | Unique `(moduleId, position)` |
| `LessonCompletion` | Student completion record | Composite primary key `(lessonId, studentId)` prevents duplicates |
| `Quiz`, `QuizQuestion` | Teacher-authored assessment and answer-key data | Question order unique per quiz |
| `QuizAttempt`, `QuizAnswer` | Submitted score and per-question answers | One attempt per `(quizId, studentId)` in current model; answer unique per attempt/question |
| `Assignment`, `AssignmentSubmission` | Work instructions, response, grade, and feedback | One submission per `(assignmentId, studentId)` |
| `ParentLinkInvitation`, `ParentChild` | Verified invitation and parent-child relationship | Parent-child composite primary key; token stored hashed |
| `LearningActivity` | Quiz, lesson completion, or first assignment-submission event for analytics | Indexed by student/date and course/date; source references are nullable |
| `PasswordResetToken` | Expiring, single-use password reset token hash | Unique token hash and user/date index |

## Important integrity policies

- Lesson completion and learning activity are created transactionally and idempotently.
- Correct quiz options remain server-side; scores come from persisted answer keys.
- Cascading deletes remove child records where they have no independent meaning; lesson activity references are nullable and use `SET NULL` when a lesson is removed.
- Date aggregation uses UTC calendar dates. A future product decision may define a school/local timezone, requiring consistent storage and display rules.
- AI conversation data is not persisted by the current tutor endpoint (`store: false`).

## Migration status

`20261201120000_course_lessons/migration.sql` adds ordered modules, lessons, lesson completions, course archival, `LESSON_COMPLETED` and `ASSIGNMENT_SUBMITTED` activity enum values, and nullable lesson/assignment references on activity records. It is additive and does not reset or delete existing data. It has not been applied because the configured `.env` database is remote. Review and apply with:

```sh
cd edunexa
npm exec prisma migrate deploy
npm exec prisma generate
```

Verify the target environment before running the command. Do not run `migrate reset` against valuable data.

## Schema change process

1. Update `schema.prisma`.
2. Create an additive migration using Prisma Migrate; review its SQL for destructive statements.
3. Generate Prisma Client.
4. Apply to a disposable/local database and verify affected workflows.
5. Apply to shared/production databases through a reviewed deployment step.
6. Update this document and the editable ER/class diagrams.
