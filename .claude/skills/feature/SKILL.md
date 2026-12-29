---
name: feature
description: Build or change a behaviour of this blog from request to a pull request ready for a person to merge - spec, AC, Gate 1, code, evidence. Use for "làm tính năng", "thêm", "đổi hành vi", "add", "build", or any request that changes what users or API clients see. Not for bugs (fix-bug) or refactors (maintain).
---

# Build a feature

The gates, AC and evidence rules are in `docs/WORKFLOW.md`. Read it first.

## Before Gate 1

1. Find the spec in `docs/specs/README.md` and read it. If no spec covers the request, plan a new one from `_TEMPLATE.md`.
2. Read the conventions of each app you will touch, and the code from the route or page down to the data.
3. For a change to an API, send the current request and read the real response.
4. Draft the AC. Include access, empty, invalid input and failure. Mark which existing AC change.
5. Look for work in progress on the same files: `git branch -a` and `git worktree list`.
6. Send the Gate 1 message and wait for a yes.

## After the yes

7. Branch from the latest `origin/main`: `feat/<short-name>`.
8. Write the approved AC into the spec first. The code then has something to answer to.
9. Work from the data outwards: entity, DTO, service, controller, `npm run api:gen`, mapper, hook, component, feature, page. Skip the layers you do not need. `frontend-skill` has the recipes for the frontend.
10. Check each AC by running it, and write down what you saw as you go. A route also gets its e2e cases (B29).
11. Read your whole diff once against the conventions, then remove what the feature does not need.
12. Continue with `open-pr`.

Stop and ask again when the approved plan no longer fits.
