# Software Requirements Specification

**Product:** EduNexa  
**Version:** 0.1 implementation baseline  
**Date:** 2026-12-01

## 1. Purpose and scope

This specification defines the EduNexa LMS requirements derived from the project's master prompt and current application. It distinguishes requirements that are already implemented from those still pending. Authenticated features require a valid session and role authorization at the server boundary.

## 2. Product context

EduNexa is a browser-based application backed by Next.js route handlers and server components, Auth.js, Prisma, PostgreSQL, and optional Gemini services. It supports Student, Teacher, Parent, and Admin roles. AI output is a draft or tutoring aid and is not asserted to be verified educational material.

## 3. User classes

- **Student:** joins courses; reads/completes lessons; attempts quizzes; submits assignments; requests tutoring; reviews progress and recommendations.
- **Teacher:** manages courses and lesson content; drafts and publishes quizzes; creates assignments; reviews submissions and student progress.
- **Parent:** accepts an invitation and sees progress only for linked children.
- **Admin:** reviews platform role requests and performs permitted administrative oversight.

## 4. Functional requirements

Priority: **P0** core safety/learning, **P1** important supporting workflow, **P2** future enhancement. Status values reflect source-level implementation, not deployment verification.

| ID | Requirement | Priority | Status |
| --- | --- | --- | --- |
| FR-01 | The system shall route users to a workspace appropriate to their current role. | P0 | Implemented; auth configuration pending verification |
| FR-02 | The system shall prevent non-teachers from creating or modifying teacher resources. | P0 | Partially implemented; audit all endpoints |
| FR-03 | A teacher shall create and edit courses, share a generated enrollment code, and archive or restore courses without deleting historical records. | P0 | Implemented in source; migration pending |
| FR-04 | A student shall join a course using its valid code, with duplicate enrollment rejected. | P0 | Implemented |
| FR-05 | A teacher shall create and edit ordered modules and lessons containing title, text, and estimated duration. | P0 | Implemented; DB migration pending |
| FR-06 | A student shall view lessons only in an enrolled course and mark each lesson complete once. | P0 | Implemented; DB migration pending |
| FR-07 | The first successful lesson completion shall record one activity event; repeats shall not inflate activity. | P0 | Implemented; DB migration pending |
| FR-08 | A teacher shall create, edit, and publish quizzes with validated multiple-choice questions. | P0 | Partially implemented; verify all lifecycle edges |
| FR-09 | A student shall submit one quiz attempt, with scores calculated on the server and persisted. | P0 | Implemented; integration verification pending |
| FR-10 | Students shall not receive answer keys before an attempt is accepted. | P0 | Requires security audit |
| FR-11 | A teacher shall create assignments and review/grade student submissions. | P0 | Implemented; integration verification pending |
| FR-12 | The student dashboard shall summarize real course, assessment, assignment, and activity data. | P1 | Partially implemented |
| FR-13 | The activity heatmap shall show 30-, 90-, and 365-day event aggregates. | P1 | Implemented for quiz, lesson, and first assignment submission events; migration pending |
| FR-14 | Recommendations shall identify supporting evidence and avoid weak-topic claims without a minimum evidence threshold. | P1 | Implemented for current rules; unit-tested |
| FR-15 | Teachers shall see analytics only for students in their courses. | P0 | Partially implemented; lesson progress, topic review signals, and 30-day activity heatmaps exist |
| FR-16 | Parents shall see data only for students linked to their account. | P0 | Partially implemented; linked-child progress and 30-day heatmaps exist; review and test |
| FR-17 | Teachers may request AI-generated quiz/assignment drafts; invalid output shall not be persisted as approved content. | P1 | Implemented; external service not verified |
| FR-18 | Students may ask the AI tutor for explanations; unavailable service shall return a clear error. | P1 | Implemented; external service not verified |
| FR-19 | Users shall receive useful empty states when no learning records exist. | P1 | Partially implemented |
| FR-20 | The application shall provide accessible, responsive pages for supported roles. | P1 | Partially implemented; review remains |

## 5. Non-functional requirements

- **Security:** enforce authentication, role checks, ownership/enrollment/relationship checks, server-side score calculation, input limits, and secret handling.
- **Privacy:** expose only the minimum student data necessary to each authorized stakeholder.
- **Integrity:** persist assessments and learning events; use unique keys/transactions for idempotent completion.
- **Usability:** present clear navigation, errors, empty states, and review steps for AI-generated work.
- **Accessibility:** semantic headings/forms, keyboard focus, labels, status announcements, sufficient contrast, and reduced motion where animation exists.
- **Compatibility:** support current evergreen desktop and mobile browsers.
- **Maintainability:** keep schema changes in additive Prisma migrations, use shared visual tokens, and retain traceability from requirements to verification.

## 6. Data and external constraints

PostgreSQL is the source of truth. Google OAuth requires a correctly configured OAuth client and deployment callback URL. Gemini features require a valid server-side `GEMINI_API_KEY`. The current lesson migration must be applied to each target database before lesson persistence is available there.

## 7. Out of scope until separately approved

Predictive machine learning, claims of proven learning gains, attendance tracking, file storage/retrieval, payments, messaging, and AI-generated grading are not included in the current implementation baseline.

## 8. Acceptance

Functional acceptance requires passing focused automated checks and a database-backed workflow review. Production integrations are accepted only after their actual deployment and provider configuration are verified; see [traceability](REQUIREMENTS_TRACEABILITY.md) and [test cases](TEST_CASES.md).
