# EduNexa Test Plan

## Purpose

Verify core workflows, server-side authorization, persisted data integrity, empty/error behavior, and honest handling of external AI/auth providers. Automated test outcomes must be recorded only after execution.

## Test levels

| Level | Scope | Current support/status |
| --- | --- | --- |
| Unit | Pure validation, recommendations, UTC aggregation | Node.js built-in test runner; recommendation tests currently exist |
| API integration | Auth, role checks, ownership/enrollment checks, transactions | Pending; needs isolated PostgreSQL and session setup |
| UI/workflow | Role journeys, responsive layouts, accessibility | Pending manual/browser pass |
| Build/static | ESLint, Prisma generation, Next production build | Available; see `PROJECT_STATUS.md` for latest executed results |
| Provider integration | Google OAuth and Gemini | Requires provider configuration; not verified in this phase |

## Environments and data

Use a disposable PostgreSQL database for migration and integration testing. Never use a shared production database for destructive fixtures. Store no real learner records in test screenshots. Use deterministic fixtures and clearly label them as test data.

## Entry/exit criteria

- Entry: dependencies installed, Prisma Client generated, test database migrated, test secrets supplied through environment.
- Exit: all required cases pass or have a documented defect; lint and build pass; migrations are reviewed; docs accurately reflect remaining failures.

## Required coverage

1. Auth and account recovery: valid/invalid credentials, Google callback configuration, role routing, logout.
2. Authorization: cross-student, cross-teacher, unlinked-parent, and non-admin access denied at the server.
3. Courses/lessons: owner can create; other teacher cannot; student enrollment required; completion is atomic/idempotent.
4. Quizzes: validation, publish state, answer-key privacy, server score calculation, duplicate attempts.
5. Assignments: enrolled submission, duplicate submission behavior, teacher-only grading, due status.
6. Analytics: empty data, UTC day boundaries, range aggregation, duplicate completion, streak policy.
7. Recommendations: overdue work, topic minimum-evidence threshold, course next lesson, no-data empty state.
8. AI: valid/invalid output, missing key, quota/timeout, unauthorized request, no false-success persistence.
9. Accessibility: keyboard-only workflows, labels, visible focus, reduced viewport, status announcements.

## Commands

```sh
cd edunexa
npm test
npm run lint
npm run build
```

Database/API and provider tests require test-specific configuration and are not replaced by build success.
