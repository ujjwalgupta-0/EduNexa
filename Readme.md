# EduNexa

EduNexa is a role-based learning management system for students, teachers, parents, and administrators. It connects courses and lessons with quizzes, assignments, activity analytics, evidence-based recommendations, and optional AI-assisted learning.

## Current capabilities

- Student, teacher, parent, and admin workspaces with server-side role checks
- Teacher courses, enrollment codes, modules, and lessons
- Student lesson completion, quizzes, assignments, activity heatmap, and recommendations
- Teacher quiz/assignment workflows and student progress summaries
- Invitation-based parent-child linking and progress monitoring
- Optional Gemini question tutor and teacher material generation

Some new features require database migrations and external provider configuration. See [project status](edunexa/PROJECT_STATUS.md) before deployment.

## Quick start

```sh
cd edunexa
npm install
```

Configure environment variables in `edunexa/.env` using [the setup guide](edunexa/docs/INSTALLATION.md) and `.env.example`. Review and apply migrations to the intended PostgreSQL database:

```sh
npm exec prisma migrate deploy
npm exec prisma generate
npm run dev
```

Open `http://localhost:3000`. Prisma Studio is available with `npm exec prisma studio`.

## Verification

```sh
cd edunexa
npm test
npm run lint
npm run build
```

These commands do not by themselves verify live Google OAuth, SMTP, Gemini, or production database configuration.

## Project documentation

Start at [edunexa/docs/README.md](edunexa/docs/README.md) for the SRS, design/database documentation, test plan, risk register, project plan, user manual, traceability matrix, reusable templates, and editable diagrams.net files.
