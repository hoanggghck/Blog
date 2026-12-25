# Blog platform

Two independent npm apps in one repository, with no workspace tooling between them.

| Path | What | Dev URL |
|---|---|---|
| `FRONTEND/` | Next.js 15 App Router, React 19, TanStack Query 5, Zustand 5, Tailwind 4, shadcn/ui | http://localhost:3000 |
| `BACKEND/` | NestJS 11, TypeORM, PostgreSQL 15, Redis 7 | http://localhost:3088, for browsers `/api` on the frontend |

Before working in an app, read its own guide: [FRONTEND/AGENTS.md](FRONTEND/AGENTS.md) or [BACKEND/AGENTS.md](BACKEND/AGENTS.md).

## Where the truth is

1. The code.
2. The `AGENTS.md` files and `.claude/rules/`.
3. `docs/OPTIMIZATION_PLAN.md`: known problems, target design and order of work. It is git-ignored on purpose, so it exists only in the main checkout and search tools may skip it. Never commit it or copy its findings into a commit, PR or tracked file.

The READMEs and `FRONTEND/docs/` describe features and folders that do not exist. Do not use them as evidence of how the code works.

## Commands

Run these inside the app folder, with Node 22.12 or newer. CI and Docker use 24.

| Task | FRONTEND | BACKEND |
|---|---|---|
| Dev server | `npm run dev` | `npm run wdev` |
| Build | `npm run build` | `npm run build` |
| Lint | `npm run lint` | `npm run lint` (rewrites files: it runs with `--fix`) |
| API contract | `npm run api:gen` (needs the backend running, or `OPENAPI_SOURCE`) | `npm run openapi` (writes `openapi.json`, needs no database) |
| Tests | none | `npm run test:e2e` (needs Postgres and Redis, uses its own database) |

- The frontend builds without the backend: `/` and `/category` read the API on each request. Keep it that way, because CI has no backend.
- `docker compose up db redis` starts what the backend and its tests need.

## Rules for every change

- **`npm run db:reset` deletes all data**, including this app's Redis keys. Ask first. `npm run seed`, which `docker compose up` also runs, only fills an empty database.
- **An API change touches both apps.** The frontend client is generated from the backend's OpenAPI document. Run `npm run api:gen` in `FRONTEND/` and fix the mappers in the same change. CI fails on an outdated client.
- **Text people see is Vietnamese:** UI labels, toasts, validation and API messages. Code, comments, commits and docs are English.
- **No new dependency** when the platform or an installed package already does the job. Say why when you add one.
- **Stay in scope.** List unrelated problems at the end instead of fixing them.

## Git

- One branch, one pull request. Start each task on a new branch from the latest `origin/main`, named `type/short-name`. Never commit to `main` directly.
- Delete the branch locally and on GitHub once its pull request is merged. A follow-up gets a new branch, never the merged one.
- Commit subject: `type(scope): what changes for the user or developer`, with type `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build` or `chore`. The scope is the module, such as `blog`, `auth` or `seed`.
- Commit body: `- why:` bullets with the reason. The diff already shows the what.

## Done means

1. The changed behaviour was exercised, by a request, a browser or a test, and you can say what you saw.
2. `npm run build` passes in each app you changed.
3. Anything you could not check is named in the report.
