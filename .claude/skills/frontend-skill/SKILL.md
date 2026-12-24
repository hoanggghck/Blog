---
name: frontend-skill
description: Step-by-step recipes for the Next.js app in FRONTEND/ - add a query, mutation, form, list screen, page or shadcn component, change login or token handling, or debug data that is stale, missing or logged out. Use when building or fixing anything in FRONTEND/, or when asked where a frontend file belongs.
---

# Frontend recipes

`FRONTEND/AGENTS.md` holds the rules: folder roles, data, rendering, style. Read it first if it is not loaded. This skill holds the steps.

| Task | Read |
|---|---|
| Add a query, mutation, form, list, page or UI component | [references/recipes.md](references/recipes.md) |
| Login, logout, token refresh, an action that needs login | [references/auth-flow.md](references/auth-flow.md) |
| Stale data, an endless spinner, an unexpected redirect, a 400 | [references/debugging.md](references/debugging.md) |

## How data flows

```
Server:  app/**/page.tsx -> services/ -> apis/ (generated) -> mappers/ -> props -> features/ -> components/
Browser: features/ -> hooks/<domain>/ -> apis/ (generated) -> mappers/ -> hook result
```

## Order of work

1. Send the request and read the real response. The types in `src/types/` can be wrong.
2. Work upwards: `npm run api:gen`, type, mapper, hook, component, feature, page. Skip the layers you do not need.
3. Find the closest existing screen and match its structure.
4. Try the result in a browser: success, empty, error, and signed out.
