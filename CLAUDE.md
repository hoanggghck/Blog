@AGENTS.md

## Claude Code

- `.claude/rules/` loads by itself when you read a matching file. [.claude/README.md](.claude/README.md) says where a new rule belongs.
- `frontend-skill` has the step-by-step recipes for `FRONTEND/`. The rules stay in `FRONTEND/AGENTS.md`.
- To work on an item of the optimization plan (`0.4`, `D2`, `P1`), use the `plan-item` skill.
- For a change that touches auth, access rules, the schema or both apps, run the `blog-reviewer` agent before committing. Check each finding against the code before acting on it.
