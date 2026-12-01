# EduNexa Project Plan

**Planning baseline:** 2026-12-01. This is a remaining-work plan, not a claim that work has been completed or scheduled for dates not agreed with the owner.

| Phase | Work package | Dependencies | Status |
| --- | --- | --- | --- |
| 1. Audit and stabilization | Repository audit, baseline ledger, preserve existing app | None | Audit recorded; continue updates |
| 2. Foundation | Auth production configuration, authorization helpers, migrations, environment checklist | Owner-controlled OAuth/database settings | Auth explicitly deferred; lesson migration pending review/apply |
| 3. Core learning | Courses, enrollment, lessons, quizzes, assignments, completion/submission persistence | PostgreSQL migrations | Courses/quizzes/assignments exist; lesson support implemented in code, migration pending |
| 4. Analytics | Event policy, heatmap, course progress, assessment/topic analytics, streak | Persisted learning records | Student heatmap and evidence-based recommendations implemented; deeper trends remain |
| 5. AI and recommendations | Validated AI drafts/tutor, human review, grounded recommendations | Provider key and test cases | Source flows exist; provider verification pending; rule-based recommendations implemented |
| 6. Stakeholder integration | Teacher insights and relationship-scoped parent monitoring | Role-safe data layer | Progress summaries implemented; broader reporting and security tests remain |
| 7. Quality assurance | Unit/API/UI/accessibility/security checks, error/empty states | Disposable test database | Recommendation unit tests pass; integration and browser tests remain |
| 8. Documentation and deliverables | SRS, design/database docs, UML/data-flow diagrams, templates, traceability, user guide | Stable implementation and schema | Documentation in progress |
| 9. Final verification | Migrations, full lint/build/test, clean deployment and final status | Owner-controlled DB/provider settings | Not complete |

## Change control

Use additive migrations, review each schema change, and avoid destructive commands. Update `PROJECT_STATUS.md`, traceability, database documentation, and diagrams when behavior or schema changes. No Vercel deployment or external database mutation is implied by this plan.

## Milestone acceptance

Each phase is accepted only when its criteria are demonstrated by source review, automated checks, database-backed manual or automated workflows, and the relevant documentation update.
