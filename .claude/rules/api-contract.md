---
paths:
  - "BACKEND/src/**/*.controller.ts"
  - "BACKEND/src/**/dto/*.ts"
  - "BACKEND/src/**/enums/*.ts"
  - "BACKEND/src/types/**"
  - "FRONTEND/src/apis/**"
  - "FRONTEND/src/mappers/**"
  - "FRONTEND/orval.config.ts"
  - "FRONTEND/src/types/**"
  - "FRONTEND/src/const/**"
---

# API contract

```
controller + dto -> /docs-json -> FRONTEND/src/apis (generated) -> src/mappers -> src/types -> UI
```

When a route, DTO, response or enum changes:

1. Backend: the DTO, the mapping that builds the response, and `@ApiResult()` on the route.
2. `npm run api:gen` in `FRONTEND/`, and commit `src/apis/`.
3. Fix the type errors in `src/mappers/`. Change `src/types/` only when the UI needs the new data.

The compiler checks only what the types say. An `any` in a service, a raw query or a wrong entity type passes the build with a wrong document, so compare with the real response. A field returned but not documented also passes.

## Differences the mappers convert

| Value | Backend | Frontend |
|---|---|---|
| User status | 1 normal, 2 banned, 3 deleted | 1 active, 2 inactive (from 3), 3 banned (from 2) |
| Role 2 | `VIEWER` | `BLOGGER` |
| Post status | `draft`, `published`, `archived` | 1 publish, 2 draft |
| Author and commenter avatar | not returned | empty, so the UI shows the initial |
| Post `createdAt` | `Date.toString()` text | passed through |

Remove a row when both sides agree.
