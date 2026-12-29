---
name: fix-bug
description: Fix a defect in this blog from reproduction to a pull request with before and after evidence. Use for "fix", "sửa lỗi", "bug", "bị lỗi", "không chạy", an error message, a wrong status code, or when an app does not do what its spec says.
---

# Fix a bug

The gates, AC and evidence rules are in `docs/WORKFLOW.md`. Read it first.

## Before Gate 1

1. **Reproduce it.** Send the request or repeat the steps in a browser, and keep the output. If you cannot reproduce it, say what you tried and ask. Do not fix a guess.
2. **Find the AC it breaks** in `docs/specs/`. If none describes the behaviour, the spec has a hole: write the missing AC. If the code does what the spec says, it is not a bug but a change, so use `feature`.
3. **Find the cause.** Follow the wrong value back to where it is first wrong, and name that line. For frontend symptoms, start with `frontend-skill` and its `references/debugging.md`.
4. **Look for the same mistake elsewhere** with a search. Report the other places; fix them only if the plan says so.
5. Send the Gate 1 message: steps, cause (`path:line`), smallest fix, AC. Wait for a yes.

## After the yes

6. Branch from the latest `origin/main`: `fix/<short-name>`.
7. Write a test that fails because of the bug, where a request can show it (B29). Run it once before the fix.
8. Fix the cause, not the place where it shows. Leave the surrounding code alone.
9. Repeat step 1 exactly and compare. Then check the AC next to it, which share the code you changed.
10. If the spec listed the bug under "Known gaps", remove that line.
11. Continue with `open-pr`.

A security hole is described only in the chat (H7). The commit and the pull request say what the behaviour is now.
