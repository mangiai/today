# LinkedIn Content Tool V1

A Next.js + Supabase web app that turns a short daily brief into 3 grounded
LinkedIn draft options, backed by web-search context and your weekly content
strategy.

## What V1 Includes

- Daily brief wizard (5 guided prompts)
- Editable Monday-Sunday strategy template
- Research + ranking from search providers (Tavily or Serper)
- Three post options per run (tactical, contrarian, story angles)
- Manual regenerate endpoint
- Scheduled daily generation endpoint with idempotency guard
- Post-outcome capture (impressions/comments/saves/notes)
- Supabase schema with RLS owner policies

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment values:

```bash
cp .env.example .env.local
```

3. Fill `.env.local` values for Supabase, search, and LLM providers.

4. Apply the SQL migration in your Supabase project:

- Run `supabase/migrations/0001_content_tool_schema.sql` in SQL editor.

5. Start the app:

```bash
npm run dev
```

## Key Routes

- `/daily`: answer daily prompts and generate drafts
- `/strategy`: edit your weekly content framework
- `POST /api/drafts/generate`: create daily drafts
- `POST /api/drafts/regenerate`: create new alternatives
- `POST /api/scheduler/daily`: scheduled generation endpoint
- `POST /api/outcomes`: save post performance notes

## Tests and Lint

```bash
npm run lint
npm run test
```

## Scheduler Trigger

Call `POST /api/scheduler/daily` with header:

- `x-scheduler-secret: <SCHEDULER_SECRET>`

If the daily run already exists, the endpoint skips generation safely.
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
