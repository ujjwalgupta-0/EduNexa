# Software Design Description

**Date:** 2026-12-01

## Architecture

EduNexa uses a modular Next.js App Router application. Server components authenticate and query role-scoped data through Prisma. Client components handle interactive forms and call route handlers. Route handlers authenticate requests, validate payloads, enforce role/ownership/enrollment relationships, perform database mutations, and return bounded JSON responses. PostgreSQL is the source of truth. Gemini and Google OAuth are external services.

```mermaid
flowchart LR
  U[Student / Teacher / Parent / Admin] --> UI[Next.js pages and interactive components]
  UI --> RH[Next.js route handlers]
  UI --> SC[Server components]
  RH --> AUTH[Auth.js session and role checks]
  SC --> AUTH
  RH --> DAL[Prisma data access]
  SC --> DAL
  DAL --> DB[(PostgreSQL)]
  RH --> AI[Gemini API]
  AUTH --> GOOGLE[Google OAuth]
```

## Main modules

| Module | Responsibility |
| --- | --- |
| `app/(role routes)` | Authenticated role-specific pages and layouts |
| `app/api/auth` and `app/auth` | Auth.js callbacks and account recovery/verification flows |
| `app/api/teacher` | Teacher course, quiz, assignment, and AI-generation endpoints |
| `app/api/student` | Enrollment, quiz attempt, assignment submission, lesson completion, and tutor endpoints |
| `app/api/parent` | Invitation acceptance and relationship-scoped parent operations |
| `app/components/dashboard` | Role dashboard UI, navigation, progress, heatmap, and recommendation presentation |
| `lib/auth.js` | Auth.js provider setup and JWT/session role claims |
| `lib/prisma.js` | Prisma Client and PostgreSQL adapter initialization |
| `lib/quizzes.js` | Quiz payload normalization and validation |
| `lib/recommendations.js` | Transparent evidence-based student recommendation rules |
| `prisma/` | Domain schema, generated client configuration, and SQL migrations |

## Request and authorization rules

Every private page and mutation must perform its own server-side authorization. UI visibility is not authorization. Teacher resources must be scoped by `teacherId`; students must be scoped by their own ID and course enrollment; parents must be scoped through `ParentChild`; admin routes must require `ADMIN`. Use `notFound()` where returning a resource existence signal would expose another user's data.

Lesson completion is idempotent: the composite unique key on `(lessonId, studentId)` accepts one completion. In the same transaction, the server creates `LESSON_COMPLETED` only when the completion row is newly inserted. A retry returns success without a second heatmap event.

Quiz submissions calculate scores from database answer keys on the server. The question endpoint must avoid returning answer keys before accepted submission. Generated AI content remains an editable draft until teacher review and save/publish.

## Data flow: lesson lifecycle

1. Teacher creates a module under an owned course.
2. Teacher adds ordered lesson text and an estimated duration under an owned module.
3. An enrolled student opens the course page; the query scopes by `(courseId, studentId)` enrollment.
4. The student requests completion; the server verifies the lesson is in an enrolled course.
5. A transaction inserts a unique completion and, only on first insert, a learning event.
6. Dashboard aggregates events in UTC calendar days; progress derives from completion rows and actual lesson totals.

## External dependencies and failure behavior

- Google OAuth depends on provider credentials and exact authorized redirect URIs.
- Gemini calls depend on a private API key, provider quotas, valid responses, and timeouts.
- PostgreSQL connectivity is required for authenticated data pages. Migrations must be deployed before new schema features are used.
- Provider/database failures must not be represented as successful mutations or fabricated data.

## Quality attributes and remaining work

Security and data integrity are prioritized over caching. Current status still requires a complete endpoint authorization review, integration tests, production configuration verification, accessibility review, and reconciliation of the repository's two lockfiles.

## Diagrams

See editable context, use-case, activity, sequence, state, component, deployment, class, and data-flow diagrams in [`diagrams/`](diagrams/).
