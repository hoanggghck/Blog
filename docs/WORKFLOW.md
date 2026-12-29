# Workflow

How a change goes from request to merge. Agents do the work, and a person decides at both ends.

```
request -> AC + plan -> [GATE 1: person approves] -> spec + code -> verify -> review -> tick AC -> [GATE 2: person merges]
```

## Gate 1: before code

The agent sends one message and waits:

1. **Goal**, in one or two sentences, and the spec it belongs to.
2. **AC**: the new or changed criteria, with their ids.
3. **Plan**: files or layers to change, and anything risky (access, schema, data, a new dependency).
4. **Out of scope**: what a reader might expect but will not get.
5. **Questions**, only those whose answer changes the work.

A clear yes in the chat opens the gate. It covers what was in the message, nothing more. If the work turns out to need another AC, another module, a schema change or a dependency that was not listed, stop and ask again.

**Small changes.** The request itself is Gate 1 when it names the exact change, and that change touches no other behaviour, no access rule, no schema, no API contract and no dependency. A typo, a label or a comment qualifies. When in doubt, it does not.

## Specs and AC

Each feature has one file in [docs/specs/](specs/README.md), in the format of [_TEMPLATE.md](specs/_TEMPLATE.md).

A good AC:

- describes what a person or an API client can observe, not how the code does it;
- has one result, so it is either true or false;
- names the starting state, the action and the result, with exact values where they matter;
- covers failure as well: empty, not found, not allowed, network down.

Ids look like `AUTH-07`. They are never reused or renumbered. Remove an AC only when the behaviour is removed, and leave its number unused.

Refactors, dependency updates and tooling do not change a spec. Their pull request lists its own criteria as `M-1`, `M-2` and so on.

## Evidence

Every ticked AC says how it was checked and what was seen.

| AC about | Evidence |
|---|---|
| An API route | The request and its status code, with the part of the body that matters |
| Access | One status code for each: no token, a malformed token, an expired token, another user, the owner, an admin. Leave out those that cannot apply |
| A screen | What a real browser showed after the action, with the loading, empty and error states when the change touches them |
| Data | The rows before and after |
| A bug fix | The failing result before the fix and the passing one after, with the same steps |
| A refactor | The same requests or screens before and after, with the same result |

An AC that could not be checked stays unticked, with the reason. Similar code that works is not evidence.

## Checks before the pull request

Run each once, when the work is ready, and again only after a change that can affect it:

1. `npm run build` in every app that changed. In `FRONTEND/` it lints first.
2. `npm run openapi` and `npm run api:gen` when a route or DTO changed. Commit the result.
3. `npm run lint:modules` and `npm run test:e2e` when `BACKEND/` changed.
4. `node .github/scripts/check-specs.mjs`.
5. The `blog-reviewer` agent, or a second pass in a fresh context, when the change touches access, the schema or both apps. Check each finding against the code before acting on it.

## Gate 2: after code

The agent reports the AC with evidence, what it could not check, and the problems it noticed but left alone. It asks before it pushes and opens the pull request. Then a person reads the pull request and merges it.

What the person has to look at:

- Do the AC say what was wanted?
- Is the evidence real, and does it match the AC?
- Is anything in the diff outside the approved plan?

Review comments go back to the agent, on the same branch. Once the pull request is merged, everything else needs a new branch.

## What CI enforces

| Check | Fails when |
|---|---|
| Build | An app does not build from a clean checkout, or the frontend breaks a lint rule |
| Backend tests | An e2e test fails, or a module uses another module's data directly |
| API client matches the backend | `npm run api:gen` was not run |
| Production setup | The site does not start from `docker-compose.prod.yml`, or its backup cannot be restored |
| Specs cover the code | A module, screen or route has no spec, or a spec names one that does not exist |
| Pull request follows the workflow | Gate 1 is not recorded, a ticked AC has no evidence, or the spec of a changed feature is not named |

CI cannot tell whether evidence is true. That is what Gate 2 is for.
