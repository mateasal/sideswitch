# SideSwitch

SideSwitch is a daily debate-practice game. You're shown an apolitical, debatable claim and argue your case turn by turn against an AI opponent who pushes back in character and scores how persuasive you are. A persuasion meter moves with each turn; convince the opponent before you run out of turns and you win. Each turn is a single OpenAI Responses API call validated with Zod and persisted in Postgres, and finished games have a shareable result page.

> **Note:** This is Phase 1 — the playable core loop with a single seeded topic. Daily topic rotation and streaks/identity are planned follow-up phases.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui-style local components
- Prisma ORM
- PostgreSQL
- Zod
- Official OpenAI SDK
- Vitest

## Install

```bash
npm install
```

## Environment Setup

Create `.env.local` from the example:

```bash
cp .env.example .env.local
```

Set:

- `DATABASE_URL`
- `OPENAI_API_KEY`
- `NEXT_PUBLIC_APP_URL`

`SENTRY_DSN` is optional and unused in the MVP.

The default local database URL in `.env.example` expects:

- PostgreSQL running on `localhost:5432`
- a database named `sideswitch`
- a login `postgres` with password `postgres`

## Database Migration

If you want to match the provided local `DATABASE_URL`, create the local role and database first:

```bash
brew services start postgresql@14
/opt/homebrew/opt/postgresql@14/bin/psql -d postgres -c "create role postgres login password 'postgres' createdb;"
/opt/homebrew/opt/postgresql@14/bin/psql -d postgres -c "create database sideswitch owner postgres;"
```

If the role or database already exists, PostgreSQL will tell you and you can skip that step.

Generate the Prisma client:

```bash
npx prisma generate
```

Apply migrations:

```bash
npx prisma migrate deploy
```

Seed the starter topic (the homepage needs at least one active topic):

```bash
npm run seed
```

The opponent personas are hardcoded in `lib/personas.ts`.

## Development

```bash
npm run dev
```

Open `http://localhost:3000`.

## Common Failures

### `OPENAI_API_KEY is not configured`

Make sure the key is set in `.env.local`, then restart the dev server.

### `429 insufficient_quota`

The app is working, but the configured OpenAI project or API key has no remaining quota or billing capacity. Update billing or use a different key/project, then retry.

### Database connection errors

Check that:

- PostgreSQL is running on `localhost:5432`
- the `postgres` role exists with password `postgres`
- the `sideswitch` database exists
- `DATABASE_URL` in `.env.local` matches the actual local database

## Tests

```bash
npm test
```

## How a Game Works

1. The homepage shows the active topic. Clicking **Start** posts to `POST /api/games`, which creates a `Game` (assigning the user the side opposite the AI's stance) and redirects to `/play/[slug]`.
2. Each argument the user submits posts to `POST /api/games/[slug]/turns`. The route validates input with Zod and blocks unsafe text with a lightweight rule-based filter.
3. `lib/generate-turn.ts` sends one structured Responses API request to OpenAI. The reply is validated against `TurnResultSchema` and contains the opponent's rebuttal, a `persuasionDelta`, and coaching feedback.
4. The persuasion meter is updated and the turn is persisted. When the game ends (max turns reached, the opponent concedes, or the score crosses the threshold) a single extra call produces the final verdict (`FinalVerdictSchema`).
5. `GET /api/games/[slug]` and the `/play/[slug]` server component render an in-progress or completed game from the database, so finished games are shareable via a link.

## Phase 1 Scope & Limitations

- A single seeded topic. Daily topic rotation is a planned follow-up phase.
- No auth, accounts, streaks, or history yet — anonymous cookie identity is a planned phase.
- No streaming; one model call per turn plus one verdict call at the end.
- The safety layer is intentionally simple and rule-based.
