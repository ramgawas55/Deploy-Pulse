# DeployPulse

DeployPulse is a production-ready CI/CD dashboard and deploy tracker for GitHub, Vercel, and Render. It aggregates deployment status, build performance metrics, release notes, and alerting in one premium interface.

## Features

- Multi-project deployment tracking across Vercel and Render
- Deployment metrics dashboard with success rate, MTTR, and build-time charts
- Deployment detail view with build timeline, log summary, and release notes
- Rollback and re-run actions with audit logging
- Automatic release notes from commit ranges and PR numbers
- Telegram alerts for failed deployments

## Tech Stack

- Next.js App Router + TypeScript
- TailwindCSS, shadcn/ui, Framer Motion, Recharts
- NextAuth with GitHub OAuth
- Prisma ORM + PostgreSQL
- node-cron polling worker

## Setup

1. Install dependencies

```bash
npm install
```

2. Create the environment file

```bash
cp .env.example .env
```

3. Fill in required environment values

```bash
DATABASE_URL=postgresql://user:password@localhost:5432/deploypulse
NEXTAUTH_SECRET=your-secret
GITHUB_CLIENT_ID=your-client-id
GITHUB_CLIENT_SECRET=your-client-secret
GITHUB_WEBHOOK_SECRET=your-webhook-secret
VERCEL_TOKEN=your-vercel-token
RENDER_API_KEY=your-render-key
TELEGRAM_BOT_TOKEN=your-telegram-bot-token
TELEGRAM_CHAT_ID=your-telegram-chat-id
APP_URL=http://localhost:3000
ENCRYPTION_KEY=base64-32-byte-key
```

4. Run Prisma migrations

```bash
npm run db:migrate
```

5. Start the app

```bash
npm run dev
```

6. Start the polling worker

```bash
npm run worker:poll
```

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

## Deployment

### Vercel (Frontend)

- Deploy the Next.js application
- Configure environment variables in Vercel

### Render (Optional Backend or Worker)

- If running the polling worker on Render, use the `worker:poll` script
- Configure the same environment variables

## Database Migration

```bash
npx prisma migrate deploy
```

## Project Structure

- `app/` Next.js routes, API endpoints, and UI
- `lib/` integration logic, utilities, and alerting
- `prisma/` Prisma schema
- `scripts/` background polling worker
