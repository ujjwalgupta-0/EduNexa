# EduNexa Risk Register

| ID | Risk | Likelihood | Impact | Mitigation | Owner / status |
| --- | --- | --- | --- | --- | --- |
| R-01 | Production OAuth variables, callback URL, or domain configuration differ from local values. | Medium | High | Verify Vercel Production/Preview variables and Google authorized callback URI; rotate any exposed secret; test real sign-in after owner resumes auth work. | Project owner; open/deferred |
| R-02 | Lesson tables are missing from the remote database because the new migration is not applied. | High | High | Review the additive SQL, back up/confirm target, run `prisma migrate deploy`, then exercise create/read/complete flows. | Project owner; open |
| R-03 | A route returns private data across student, teacher, parent, or admin boundaries. | Medium | Critical | Centralize checks; scope Prisma queries by user and relationship; add negative authorization integration cases. | Engineering; open |
| R-04 | Quiz answer keys or client-manipulated scores compromise assessment integrity. | Medium | High | Keep answer keys in server-scoped queries; calculate score on the server; test payload and forged submissions. | Engineering; open |
| R-05 | AI generation or tutoring returns inaccurate, unsafe, or malformed material. | Medium | High | Validate structured output, make review explicit, time out/retry safely, show limitations, and never report fabricated success. | Teacher/system; mitigated in source, provider tests open |
| R-06 | AI credentials are absent, over quota, or exposed in browser/build output. | Medium | High | Keep keys server-only in environment settings; verify provider calls and quotas; rotate exposed keys. | Project owner; open |
| R-07 | UTC heatmap dates differ from users' school timezone near midnight. | Medium | Medium | Document UTC policy; evaluate school-local configuration before using for high-stakes decisions. | Product; open |
| R-08 | Sparse data makes topic recommendations unstable. | High for new users | Medium | Require minimum evidence, display source counts, provide empty state, avoid prediction claims. | Mitigated by rules; evaluation open |
| R-09 | Data migration or deployment breaks existing production records. | Low | Critical | Use additive migration, inspect SQL, run against a disposable copy, back up and deploy deliberately; never reset production. | Project owner; open |
| R-10 | Duplicate root/app lockfiles cause the deployment system to choose the wrong root or dependency graph. | Medium | Medium | Select a canonical workspace and package-lock strategy; set explicit Next/Vercel root; verify clean deployment build. | Engineering; open |
| R-11 | No browser/API integration suite detects regressions in critical learning flows. | High | High | Add isolated DB-backed authorization, quiz, lesson, parent, and AI failure tests; record environment and outcomes. | Engineering; open |
| R-12 | Learner and parent data are retained or displayed beyond necessary scope. | Medium | High | Minimize DTOs, scope parent relationship, define retention/privacy notice, review exports and account deletion. | Product/security; open |

Review this register at each release and update probability, impact, mitigation, and status with evidence.
