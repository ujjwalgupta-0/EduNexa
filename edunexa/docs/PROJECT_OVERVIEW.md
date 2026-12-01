# EduNexa Project Overview

## Purpose

EduNexa is a web learning management system for students, teachers, parents, and administrators. It connects course enrollment and lessons with quizzes, assignments, recorded activity, performance summaries, and AI-assisted learning workflows.

## Problem addressed

Learning content, marks, participation, and family communication often live in separate tools. A score by itself does not show what a student studied or what they might review next. Teachers need a practical way to create learning materials and inspect class work. Parents need an authorized view of a linked student's progress.

## Objectives

1. Provide role-specific workspaces with server-side access checks.
2. Let teachers create courses, modules, lessons, quizzes, and assignments.
3. Let students enroll, study lesson material, submit assessments, and review progress.
4. Record meaningful learning events in PostgreSQL and visualize consistency.
5. Produce transparent recommendations from actual course, assignment, and assessment evidence.
6. Give teachers and linked parents appropriate progress summaries.
7. Provide AI-assisted material generation and tutoring with human review and failure handling.
8. Maintain editable engineering documentation and traceable project status.

## Stakeholders

| Stakeholder | Main needs |
| --- | --- |
| Student | Courses, lessons, quizzes, assignments, guidance, progress visibility |
| Teacher | Course content, assessment creation, grading, student insights |
| Parent | Progress of children explicitly linked to their account |
| Admin | Role request and platform oversight workflows |
| Project maintainer | Secure, maintainable code, migrations, verification, documentation |

## Technology

- Next.js App Router 16 and React 19
- JavaScript modules and Tailwind CSS 4
- Auth.js / NextAuth 5 for credentials and Google identity flows
- Prisma 7 with PostgreSQL and the PostgreSQL driver adapter
- Gemini API for teacher content generation and student tutoring

## Scope and current status

Implemented flows include course enrollment, lesson delivery/completion, quizzes, assignments, parent links, dashboards, and AI request handlers. Lesson migration deployment, production authentication, external AI configuration, complete reporting, and the remaining engineering deliverables require verification or completion. See [the status ledger](../PROJECT_STATUS.md).

## Success measures

Success is assessed through working, authorized workflows and tests, not fabricated sample metrics: persistent course and assessment data; idempotent lesson events; correct heatmap aggregation; evidence-linked recommendations; and accurate parent/teacher access boundaries.
