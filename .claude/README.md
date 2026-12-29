# Agent harness

How agents are guided in this repo, and where a new rule belongs. [docs/WORKFLOW.md](../docs/WORKFLOW.md) describes the work itself.

| Layer | File | Loaded | Holds |
|---|---|---|---|
| Always | `/AGENTS.md`, imported by `/CLAUDE.md` | Every session | The two gates, hard rules (H), comment rules (C), commands |
| App | `FRONTEND/AGENTS.md`, `BACKEND/AGENTS.md` | When a file in that app is read | Conventions: F1 to F29, B1 to B37 |
| Topic | `.claude/rules/*.md` | When a file matching `paths` is read | Concerns that cut across folders: contract, auth, database, specs |
| Feature | `docs/specs/*.spec.md` | When the work touches that feature | Access, behaviour, AC and known gaps |
| Steps | `.claude/skills/*/SKILL.md` | When the task matches or the user calls it | `feature`, `fix-bug`, `maintain`, `open-pr`, `plan-item`, `frontend-skill` |
| Second opinion | `.claude/agents/*.md` | When called | Review in a clean context, read-only |
| Enforcement | `.claude/settings.json`, ESLint, `.github/` | Always | What must hold even if the text is ignored |

`AGENTS.md` is the shared format that other agents read too. Each `CLAUDE.md` imports the one beside it and adds only what is specific to Claude Code.

## Where a new rule goes

1. Can a tool enforce it? Use ESLint, a test, CI or a permission, and do not write it down as well.
2. Does it say what one feature does? That feature's spec.
3. Is it true for one app? That app's `AGENTS.md`.
4. Does it concern files spread over both apps? `.claude/rules/`, with `paths`.
5. Is it a sequence of steps? A skill.
6. Does it matter in almost every session? The root `AGENTS.md`.

## Keeping it useful

- Add a rule after a real mistake or a decision of the user, not in advance.
- Write each rule once. A second copy goes stale.
- Rules have ids that reviews and pull requests cite. Add a new one at the end of its list, and never reuse or renumber an id.
- Changing a rule is a change like any other: Gate 1, then `maintain`.
- Delete a rule when the code or a tool makes it unnecessary.
- Keep the root file under 100 lines, since every session pays for it.

## Remove when fixed

- The `seed` and `up` entries in `settings.json`. Seeding no longer deletes data.
- Rows of the mismatch table in `rules/api-contract.md`.
- B30, once `npm test` resolves `src/...`.
