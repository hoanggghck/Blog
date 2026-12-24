# Agent harness

How coding agents are guided in this repo, and where a new rule belongs.

| Layer | File | Loaded | Holds |
|---|---|---|---|
| Always | `/AGENTS.md`, imported by `/CLAUDE.md` | Every session | Repo map, commands, rules for every change |
| App | `FRONTEND/AGENTS.md`, `BACKEND/AGENTS.md` | When a file in that app is read | Folder roles, patterns, style |
| Topic | `.claude/rules/*.md` | When a file matching `paths` is read | Concerns that cut across folders: contract, auth, database |
| Workflow | `.claude/skills/*/SKILL.md` | When the task matches or the user calls it | Steps for a repeated job |
| Second opinion | `.claude/agents/*.md` | When called | Review in a clean context, read-only |
| Enforcement | `.claude/settings.json`, ESLint, CI | Always | What must hold even if the text is ignored |

`AGENTS.md` is the shared format that other agents read too. Each `CLAUDE.md` imports the one beside it and adds only what is specific to Claude Code. The rules folder, skills and agents are Claude Code features.

## Where a new rule goes

1. Can a tool enforce it? Use ESLint, a test, CI or a permission, and do not write it down as well.
2. Is it true for one app? That app's `AGENTS.md`.
3. Does it concern files spread over both apps? `.claude/rules/`, with `paths`.
4. Is it a sequence of steps? A skill.
5. Does it matter in almost every session? The root `AGENTS.md`.

## Keeping it useful

- Add a rule after a real mistake, not in advance.
- Write each rule once. A second copy goes stale.
- Describe what the code does today. Plans belong in the plan.
- Delete a rule when the code or a tool makes it unnecessary.
- Keep the root file under 100 lines, since every session pays for it.

## Remove when fixed

- The seed warning in `/AGENTS.md`, and the `seed` and `up` entries in `settings.json`, once seeding no longer deletes data.
- Rows of the mismatch table in `rules/api-contract.md`.
