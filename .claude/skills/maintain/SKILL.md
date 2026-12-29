---
name: maintain
description: Change this blog without changing its behaviour - refactor, convention cleanup, dependency update, tooling, CI, docs, database upkeep. Use for "refactor", "dọn code", "nâng version", "bảo trì", "cleanup", "sửa theo convention", or working through the convention audit.
---

# Maintain

The gates, AC and evidence rules are in `docs/WORKFLOW.md`. Read it first. Behaviour stays the same here. If it has to change, use `feature`.

## Before Gate 1

1. Name one goal, such as one rule id across one module, or one dependency. Two goals are two pull requests.
2. Write down the behaviour that must survive: the AC of each spec whose `paths` you touch.
3. Record how it behaves now: responses, status codes or screens. This is the "before" of your evidence.
4. Write the criteria as `M-1`, `M-2`: what is true after the change, and that the AC above still hold.
5. Send the Gate 1 message and wait for a yes.

## After the yes

6. Branch from the latest `origin/main`: `refactor/`, `build/`, `docs/`, `test/` or `perf/` plus a short name.
7. Move or rename in one commit and edit in another, so that a person can read the diff.
8. Repeat the recording from step 3 and compare. Any difference is a bug in the refactor.
9. If files moved, update `paths` in the spec. Continue with `open-pr`.

## By kind

| Kind | Also |
|---|---|
| Dependency | Read the changelog between the two versions. Commit the lockfile. Run `npm audit --omit=dev` before and after |
| Convention cleanup | Take the item from `docs/CONVENTION_AUDIT.md` in the main checkout, and mark it done there after the merge |
| Schema or data | `.claude/rules/database.md`. Say in the Gate 1 message what happens to existing rows and how to go back |
| CI or harness | Show the check failing on a bad case and passing on a good one |
