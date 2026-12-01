# Test Cases

Status is **Not run** unless execution evidence is added. Unit cases marked Passed were automated Node tests executed on 2026-12-01.

| ID | Requirement | Scenario / steps | Expected result | Status |
| --- | --- | --- | --- | --- |
| TC-REC-01 | FR-14 | Supply an unsubmitted assignment with a past due date to recommendation function | Assignment recommendation links to that assignment and explains due-date evidence | Passed (unit) |
| TC-REC-02 | FR-14 | Supply three topic answers with less than 60% accuracy | Topic review recommended with correct/total evidence | Passed (unit) |
| TC-REC-03 | FR-14 | Supply fewer than three topic answers | No weak-topic recommendation | Passed (unit) |
| TC-REC-04 | FR-14 | Supply overdue tasks, a next lesson, and a pending quiz | Results capped at three and link to each actual record | Passed (unit) |
| TC-HEAT-01 | FR-13 | Aggregate events around UTC midnight | Events are grouped by UTC date and empty days remain zero | Passed (unit) |
| TC-HEAT-02 | FR-13 | Calculate streak across an inactive day | Streak uses today or falls back to yesterday and stops at a gap | Passed (unit) |
| TC-QUIZ-VAL-01 | FR-08 | Validate multiple-choice quiz payload | Valid payload normalizes; duplicate options and invalid fields are rejected | Passed (unit) |
| TC-LESSON-01 | FR-05 | Teacher creates module and lesson in own course | Ordered content persists and appears to enrolled students | Not run; DB migration pending |
| TC-LESSON-02 | FR-06 | Student opens a course without enrollment | Lesson content is not disclosed; response is not found/denied | Not run |
| TC-LESSON-03 | FR-07 | Enrolled student completes same lesson twice | One completion row and one activity event; retry succeeds idempotently | Not run; DB migration pending |
| TC-LESSON-04 | FR-02 | Different teacher posts lesson under another teacher's course | Server returns 404/denial; database unchanged | Not run |
| TC-ACT-ASSIGN-01 | FR-13 | Student submits an assignment, then edits the ungraded response | One submission activity event is recorded; edits do not add duplicate events | Not run; DB migration pending |
| TC-TEACHER-TOPIC-01 | FR-15 | Aggregate a student's quiz answers by topic | Show a review signal only when at least three answers exist and accuracy is below 60%, scoped to quizzes owned by the teacher | Not run |
| TC-COURSE-ARCHIVE-01 | FR-03 | Archive a course, attempt a new join, then restore it | Existing students retain records, join code no longer enrolls new students, and restored course accepts new enrollments | Not run; DB migration pending |
| TC-QUIZ-01 | FR-09 | Submit manipulated score with valid quiz answers | Server ignores client score and calculates from answer key | Not run |
| TC-QUIZ-02 | FR-10 | Student inspects quiz payload before submission | Correct option index and answer key are absent | Not run; security audit needed |
| TC-PARENT-01 | FR-16 | Parent requests an unlinked student's page/data | No data disclosed | Not run |
| TC-HEAT-01 | FR-13 | Events occur near UTC midnight and aggregate into selected ranges | Each event is grouped by documented UTC day; empty days show zero | Not run |
| TC-AI-01 | FR-17 | Gemini key missing or provider times out | Clear retryable error; no successful draft saved | Not run; provider config pending |
| TC-EMPTY-01 | FR-19 | User has no enrollments, lessons, attempts, or activity | Helpful empty states; no invented counts | Not run |

## Execution record

- 2026-12-01: `npm test` — 10 tests passed, 0 failed.
- 2026-12-01: focused ESLint for changed lesson/dashboard/recommendation files — passed.
- 2026-12-01: `npm run build` — passed with explicit Turbopack root configuration.
