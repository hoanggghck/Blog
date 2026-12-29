@AGENTS.md

## Claude Code

- Start with the skill for the kind of work: `feature`, `fix-bug` or `maintain`. Each ends in `open-pr`. For an item of the optimization plan (`0.4`, `D2`, `P1`), start with `plan-item`.
- `frontend-skill` has the step-by-step recipes for `FRONTEND/`. The rules stay in `FRONTEND/AGENTS.md`.
- `.claude/rules/` loads by itself when you read a matching file. [.claude/README.md](.claude/README.md) says where a new rule belongs.
- Plan mode is a good place for the Gate 1 message: accepting the plan opens the gate.
- For a change that touches access, the schema or both apps, run the `blog-reviewer` agent before `open-pr`. Check each finding against the code before acting on it.
