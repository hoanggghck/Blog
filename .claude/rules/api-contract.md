---
paths:
  - "BACKEND/src/**/*.controller.ts"
  - "BACKEND/src/**/dto/*.ts"
  - "BACKEND/src/**/enums/*.ts"
  - "BACKEND/src/types/**"
  - "FRONTEND/src/apis/**"
  - "FRONTEND/src/types/**"
  - "FRONTEND/src/const/**"
---

# API contract

Backend and frontend types are written by hand and nothing compares them. When a route, DTO, response or enum changes, follow it through:

1. Backend: DTO, controller, and the mapping that builds the response.
2. `FRONTEND/src/types/<domain>.ts`, then `FRONTEND/src/apis/<domain>.ts`.
3. The hook in `FRONTEND/src/hooks/<domain>/`, with its query key and `FormData` fields.
4. Callers: search the whole frontend for the changed field.

Read the real response before typing it. Do not trust the existing frontend type.

## Known mismatches

Convert at the `apis/` or `hooks/` boundary, and do not build new code on the wrong side.

| Value | Backend | Frontend |
|---|---|---|
| User status | 1 normal, 2 banned, 3 deleted | 1 active, 2 inactive, 3 banned |
| Role 2 | `VIEWER` | `BLOGGER` |
| Post status | `draft`, `published`, `archived` | 1 publish, 2 draft |
| Post response | no `status`, `tagId`, `categoryId` or `author.avatar` | `BlogType` declares all four |

Remove a row when it is fixed.
