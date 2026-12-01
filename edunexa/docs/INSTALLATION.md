# Installation and Setup

## Requirements

- Node.js version compatible with the project’s Next.js 16 runtime
- npm
- PostgreSQL database
- Optional: Google OAuth web client for Google sign-in
- Optional: Gemini API key for AI material generation and tutoring
- SMTP account for password account verification and reset mail

## Install and configure

```sh
cd edunexa
npm install
```

Copy `.env.example` to `.env` and fill values locally. Never commit `.env` or paste secrets into issues/chat.

| Variable | Used for | Required |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection used by Prisma | Yes |
| `AUTH_SECRET` | Auth.js session/token signing secret | Yes for deployed auth |
| `AUTH_GOOGLE_ID` | Google OAuth client ID | For Google sign-in |
| `AUTH_GOOGLE_SECRET` | Google OAuth client secret | For Google sign-in |
| `GEMINI_API_KEY` | AI generation and student tutoring | For AI features |
| SMTP variables in `.env.example` | Verification and password reset email | For email flows |

Provider-specific Vercel environment values must be configured in the appropriate Production/Preview environments and take effect after redeploy. Google’s OAuth client needs an authorized redirect URI matching the deployed domain: `https://YOUR-DOMAIN/api/auth/callback/google`. Do not enter the placeholder literally.

## Database setup

Review migration SQL and confirm the target database before applying migrations. The current lesson migration adds tables and enum values without dropping existing data.

```sh
npm exec prisma migrate deploy
npm exec prisma generate
```

The repository’s `.env` was found to point to a remote database during this project pass. The lesson migration was therefore not applied automatically. Run the commands only after confirming the target and backup policy.

## Run locally

```sh
npm run dev
```

The development server starts at `http://localhost:3000`. Optional database browser:

```sh
npm exec prisma studio
```

## Verification commands

```sh
npm test
npm run lint
npm run build
```

Build success does not verify that Google OAuth, SMTP, Gemini, or the live database is configured correctly.

## Deployment notes

Configure the Vercel project root as `edunexa` (the app folder) or explicitly manage the duplicated root/app lockfiles. Set Production/Preview variables correctly. Apply reviewed migrations to the intended database before deploying features that depend on them. Verify the deployed callback and a real test account in the target environment.
