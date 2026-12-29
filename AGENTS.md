# Blog platform

Two independent npm apps in one repository, with no workspace tooling between them.

| Path | What | Dev URL |
|---|---|---|
| `FRONTEND/` | Next.js 16 App Router, React 19, TanStack Query 5, Zustand 5, Tailwind 4, shadcn/ui | http://localhost:3000 |
| `BACKEND/` | NestJS 11, TypeORM, PostgreSQL 15, Redis 7 | http://localhost:3088, for browsers `/api` on the frontend |

## How work happens

Agents write all the code. A person decides at two points:

- **Gate 1, before code:** a person approves the acceptance criteria (AC) and the plan.
- **Gate 2, after code:** a person reads the pull request with its ticked AC, and merges it.

Between the gates the agent works alone. Read [docs/WORKFLOW.md](docs/WORKFLOW.md), then the steps for the kind of work:

| Work | Steps |
|---|---|
| New or changed behaviour | [feature](.claude/skills/feature/SKILL.md) |
| Something does not do what its spec says | [fix-bug](.claude/skills/fix-bug/SKILL.md) |
| Refactor, dependencies, tooling, docs | [maintain](.claude/skills/maintain/SKILL.md) |
| Opening the pull request, for all of them | [open-pr](.claude/skills/open-pr/SKILL.md) |

Before you touch an app, read its conventions: [FRONTEND/AGENTS.md](FRONTEND/AGENTS.md) or [BACKEND/AGENTS.md](BACKEND/AGENTS.md).

## Hard rules

Only the user can waive one, in the chat and for one change. The pull request then names the rule and the reason.

- **H1. No code before Gate 1.** Reading, reproducing and writing the spec are allowed.
- **H2. Agents do not merge.** They also never push to `main`, force-push, or change a pull request that is merged.
- **H3. Every feature has a spec** in [docs/specs/](docs/specs/README.md). A pull request that changes behaviour changes the spec too.
- **H4. Tick an AC only after you ran it** and can say what you saw. Reading the code or a passing build is not evidence of behaviour.
- **H5. The backend decides access.** Hidden buttons and frontend redirects protect nothing.
- **H6. Ask before anything that can lose data:** `npm run db:reset`, which also deletes this app's Redis keys, dropping or renaming a column, deleting files you did not create.
- **H7. This repository is public.** No secret, no personal data and no description of an unfixed security hole in a file, commit or pull request.
- **H8. An API change touches both apps** in one pull request: DTO, `npm run api:gen`, mapper, UI. CI fails on an outdated client.
- **H9. Stay in scope.** List other problems at the end instead of fixing them. No new dependency when the platform or an installed package does the job.
- **H10. People read Vietnamese, developers read English.** UI labels, toasts, validation and API messages are Vietnamese. Code, comments, specs, commits and pull requests are English.

## Comments

- **C1.** Say why, or name a constraint the code cannot show. Never repeat what the next line does.
- **C2.** Use one `/** */` line on an exported function, type field or column whose meaning is not in its name.
- **C3.** Do not write section labels (`// State`, `// Handler`), banners, file paths or authors, and do not keep commented-out code. Git has the history.
- **C4.** Unfinished work is `// TODO(<AC id>): <what is missing>`, and the spec lists the same gap.
- **C5.** Two files that must stay equal each name the other in a comment.

## Where the truth is

1. The code says what the app does. The specs say what it should do. When they differ, that is a bug or a gap: report it, do not guess.
2. The `AGENTS.md` files and `.claude/rules/` say how code is written. Old code that breaks a rule is not a pattern to copy.
3. `docs/OPTIMIZATION_PLAN.md` and `docs/CONVENTION_AUDIT.md` list known problems. Both are git-ignored and exist only in the main checkout. Never commit them or copy their findings into a tracked file.

The READMEs of the two apps and `FRONTEND/docs/` describe features that do not exist. Do not use them as evidence.

## Commands

Run these inside the app folder, with Node 22.12 or newer. CI and Docker use 24.

| Task | FRONTEND | BACKEND |
|---|---|---|
| Dev server | `npm run dev` | `npm run wdev` |
| Build | `npm run build`, which lints first | `npm run build` |
| Lint | `npm run lint` | `npm run lint` (rewrites files: it runs with `--fix`) |
| API contract | `npm run api:gen` (needs the backend running, or `OPENAPI_SOURCE`) | `npm run openapi` (writes `openapi.json`, needs no database) |
| Tests | none | `npm run test:e2e` (needs Postgres and Redis, uses its own database) |

- From the root, `node .github/scripts/check-specs.mjs` checks that every module, screen and route has a spec.
- `docker compose up db redis` starts what the backend and its tests need. `docker compose up` also runs `npm run seed`, which only fills an empty database.
- The frontend builds without the backend, because CI has none for it. Keep it that way.

## Git

- One branch, one pull request. Start from the latest `origin/main`, named `type/short-name`. Delete the branch after the merge; a follow-up gets a new one.
- Commit subject: `type(scope): what changes for the user or developer`, with type `feat`, `fix`, `refactor`, `perf`, `docs`, `test`, `build` or `chore`. The scope is the module, such as `blog`, `auth` or `seed`.
- Commit body: `- why:` bullets with the reason. The diff already shows the what.
