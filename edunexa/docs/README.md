# EduNexa Documentation

This documentation describes the implementation in `../app`, `../lib`, and `../prisma` as audited on 2026-12-01. Feature status uses **implemented**, **partially implemented**, **pending configuration**, and **not implemented** deliberately; a source file alone does not prove a feature is live.

## Project documents

- [Project overview](PROJECT_OVERVIEW.md)
- [Software requirements specification](SRS.md)
- [Software design description](SOFTWARE_DESIGN.md)
- [Database design](DATABASE.md)
- [Novelty and limitations](NOVELTY_AND_LIMITATIONS.md)
- [Test plan](TEST_PLAN.md)
- [Test cases](TEST_CASES.md)
- [Risk register](RISK_REGISTER.md)
- [Project plan](PROJECT_PLAN.md)
- [User manual](USER_MANUAL.md)
- [Installation and setup](INSTALLATION.md)
- [Requirements traceability](REQUIREMENTS_TRACEABILITY.md)
- [Current project status](../PROJECT_STATUS.md)

## Editable diagrams

The `diagrams/` folder contains 19 individual diagrams.net files. These are editable XML diagrams, not screenshots. Update them when implementation or schema changes; validate each file as XML before delivery.

## Reusable templates

The `templates/` folder contains blank project planning, requirements, testing, bug, decision, weekly progress, and AI evaluation templates. Example rows are labeled as examples and are not project test evidence.

## Status caveat

The new course lesson migration is additive but has not been applied to the remote database configured in `.env`. Google OAuth and AI provider behavior on Vercel remain externally configured and unverified. See [installation and setup](INSTALLATION.md) and [project status](../PROJECT_STATUS.md).
