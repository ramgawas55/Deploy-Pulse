# DeployPulse
CI/CD Dashboard + Deploy Tracker for Vercel + Render + GitHub  
Created by Ram Gawas

## What DeployPulse Does
- Consolidates deployments from GitHub, Vercel, and Render into one view
- Tracks build status, duration, and environment for each deployment
- Stores commit history from GitHub pushes
- Generates release notes from commit ranges and PR references
- Sends Telegram alerts for failed deployments
- Provides per-deployment detail pages with logs and timeline snapshots

Why this matters: teams get a single, reliable view of what shipped and why.

## How It Works
- GitHub webhooks → store commits in the database
- Vercel/Render events (webhook or polling) → store deployments
- Release notes generation → commit range between deployments
- Alerts → Telegram notifications for failure events
- A node-cron polling worker runs periodically to catch missed webhook events

## Features
### Tracking
- Multi-project deployment tracking across Vercel and Render
- Deployment detail view with timeline and log summary

### Release Notes
- Automatic release notes from commit ranges and PR numbers

### Alerts
- Telegram alerts for failed deployments

### Actions (Rollback / Redeploy)
- Re-run and rollback actions with audit logging
- Limited and provider-dependent (Vercel/Render support varies)

### Analytics
- Deployment metrics dashboard with success rate, MTTR, and build-time charts

## Tech Stack
- Frontend: Next.js App Router, TypeScript, TailwindCSS, Framer Motion, Recharts
- Backend: Next.js API routes + Prisma ORM
- Database: PostgreSQL
- Auth: NextAuth with GitHub OAuth
- Jobs/Scheduler: node-cron polling worker
- Integrations: GitHub, Vercel, Render, Telegram

## Quick Start (Local)
### Prereqs
- Node.js 18+ (or 20+)
- PostgreSQL database (local or Neon)
- GitHub OAuth app (for login)

### Install
```bash
npm install
```

### Create the environment file
```bash
cp .env.example .env
```

### Generate Prisma client and migrate
```bash
npm run db:generate
npm run db:migrate
```

### Start the app
```bash
npm run dev
```

### Start the polling worker (optional but recommended)
```bash
npm run worker:poll
```

### Common local errors
- Invalid `DATABASE_URL`: check user/password, database name, and SSL flags
- Missing envs: ensure all required variables are set
- SSL errors on Neon: add `?sslmode=require` to the connection string

## Environment Variables
| Variable | Purpose | Where to get it |
| --- | --- | --- |
| DATABASE_URL | PostgreSQL connection string | Neon console (connection string) |
| NEXTAUTH_SECRET | Session encryption secret | Generate with `openssl rand -base64 32` or Node crypto |
| GITHUB_CLIENT_ID | GitHub OAuth client ID | GitHub OAuth App |
| GITHUB_CLIENT_SECRET | GitHub OAuth client secret | GitHub OAuth App |
| GITHUB_WEBHOOK_SECRET | GitHub webhook signature secret | GitHub webhook settings |
| VERCEL_TOKEN | API token for Vercel | Vercel account settings → Tokens |
| RENDER_API_KEY | API key for Render | Render account settings |
| TELEGRAM_BOT_TOKEN | Telegram bot token | BotFather on Telegram |
| TELEGRAM_CHAT_ID | Chat ID for alerts | Telegram chat (bot added) |
| APP_URL | Base URL of your app | Localhost or Vercel domain |
| ENCRYPTION_KEY | Base64 32-byte key for token encryption | Generate with Node crypto |

## Webhook Setup
### GitHub
- Payload URL: `https://your-app-domain.com/api/webhooks/github`
- Content type: `application/json`
- Events: `push`
- Secret: match `GITHUB_WEBHOOK_SECRET`

### Vercel
- Webhook URL: `https://your-app-domain.com/api/webhooks/vercel`
- Events: `deployment.created`, `deployment.succeeded`, `deployment.error`, `deployment.canceled`

### Render
- Webhook URL: `https://your-app-domain.com/api/webhooks/render`
- Events: deploy events

## Deployment Guide (Free-tier friendly)
### Vercel (Next.js app)
- Import the GitHub repo in Vercel
- Root Directory: `./`
- Build Command: `npm run build`
- Install Command: `npm install && npx prisma generate`
- Add all environment variables from the table above

### Neon (Postgres)
- Create a Neon project and database
- Copy the connection string into `DATABASE_URL`

### Run migrations on production DB
```bash
npx prisma migrate deploy
```

### Background worker options
- Recommended: host `npm run worker:poll` on a small worker (Render, Fly.io, or a VM)
- Free-tier alternative: set up GitHub Actions or Vercel Cron to trigger polling as a recommended enhancement

## Security Notes
- Never commit `.env` files
- `ENCRYPTION_KEY` encrypts stored integration tokens
- GitHub webhook signatures are verified with `GITHUB_WEBHOOK_SECRET`

## Roadmap
- Integrations management UI
- Alert rule configuration per project
- Deployment trends by environment and provider
- Webhook retry visibility
- Slack alerts alongside Telegram
- Read-only sharing links for stakeholders

## License + Credits
License: Not specified  
Created by Ram Gawas

## Need help?
- OAuth login fails: check the GitHub callback URL matches your `APP_URL`
- Webhook 401: confirm `GITHUB_WEBHOOK_SECRET` is correct
- Database connection issues: verify SSL flags in `DATABASE_URL`
