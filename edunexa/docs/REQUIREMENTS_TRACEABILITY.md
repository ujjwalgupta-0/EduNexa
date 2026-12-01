# Requirements Traceability Matrix

| Requirement | Implementation | Verification | Current status |
| --- | --- | --- | --- |
| FR-01 role workspaces | `app/dashboard/page.js`, role pages, `lib/auth.js` | Auth and routing cases required | Source implemented; deployment auth deferred |
| FR-02 server authorization | `app/api/**/route.js`, role page guards | Negative role/owner/relationship API tests | Partial; audit required |
| FR-03 course lifecycle | `app/api/teacher/courses/route.js`, `CourseManager.js` | Teacher create/edit/archive/restore/join lifecycle case | Implemented in source; migration pending; integration not run |
| FR-04 join course | `app/api/student/courses/route.js`, `CourseEnrollment.js` | Valid/duplicate code cases | Implemented; integration not run |
| FR-05 course modules/lessons | `CourseContentManager.js`, `app/api/teacher/courses/[courseId]/content/route.js`, Prisma models | TC-LESSON-01 | Implemented in source; migration pending |
| FR-06 lesson access/completion | `app/student/courses/[courseId]`, `app/api/student/lessons/[lessonId]/complete/route.js` | TC-LESSON-02 | Implemented in source; migration pending |
| FR-07 idempotent activity | `LessonCompletion` unique key and transactional event insert | TC-LESSON-03 | Implemented in source; migration pending |
| FR-08 quiz lifecycle | `app/teacher/quizzes`, `lib/quizzes.js`, teacher quiz API | Quiz create/edit/publish cases | Partial; verify lifecycle edges |
| FR-09 quiz attempt scoring | `app/api/student/quizzes/[quizId]/attempts/route.js` | Forged score and duplicate attempt cases | Source present; test pending |
| FR-10 answer-key privacy | Student quiz page and attempt API | Inspect pre-submit payload | Audit/test pending |
| FR-11 assignments | `app/teacher/assignments`, `app/student/assignments`, APIs | Submission/grading cases | Source present; integration pending |
| FR-12 student overview | `app/student/dashboard/page.js`, `StudentDashboard.js`, `CourseCard.js` | Empty-data and data-integrity cases | Partially implemented |
| FR-13 activity ranges | `LearningActivityHeatmap.js`, student dashboard query | Range, UTC, empty heatmap cases | Implemented for quiz, lesson, and first assignment submission events; DB migration pending |
| FR-14 recommendations | `lib/recommendations.js` | `tests/recommendations.test.js` | Implemented; 3 automated tests pass |
| FR-15 teacher insights | `app/teacher/students/page.js`, `ActivityHeatmapStrip.js` | Cross-course isolation and analytics tests | Partial; lesson progress, evidence-based topic review signals, and 30-day activity heatmap implemented; test pending |
| FR-16 parent privacy/progress | `app/parent/dashboard/page.js`, parent-child API/model, `ActivityHeatmapStrip.js` | Linked/unlinked parent cases | Partial; linked-child lesson progress and 30-day activity heatmap implemented; test pending |
| FR-17 AI draft generation | `app/api/teacher/ai-generate/route.js`, generator UI | Validation/timeout/provider cases | Source implemented; provider unverified |
| FR-18 AI tutor | `app/api/student/doubt-solver/route.js`, `DoubtSolver.js` | Auth, missing key, timeout cases | Source implemented; provider unverified |
| FR-19 empty/error states | Role dashboard/forms/API responses | No-data/failure cases | Partial; review pending |
| FR-20 accessible responsive UI | Shared tokens and responsive Tailwind layouts | Keyboard/viewport/accessibility review | Partial; review pending |

## Verification evidence

- Recommendation, quiz-validation, and heatmap unit suite: 10/10 passed on 2026-12-01.
- Full ESLint and Prisma schema validation: passed on 2026-12-01.
- Next production build: passed on 2026-12-01 with the explicit Turbopack root; no workspace-root warning.
- External providers and database-backed new lesson flow: not verified; migration is pending deliberate deployment.
