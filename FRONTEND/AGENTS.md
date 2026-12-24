# Frontend

## Where code goes

| Folder in `src/` | Holds | May import from |
|---|---|---|
| `app/` | Routes, layouts, metadata, server-side fetching for the first render | anything below |
| `features/<area>/` | Screen sections with state and data, named `<Name>Feature.tsx`, plus their dialogs | `hooks` (or `apis` in a Server Component), `components`, `stores`, `provider` |
| `layouts/` | Header and footer | `hooks`, `components`, `stores`, `provider` |
| `components/<area>/` | Presentation only: props in, callbacks out, local UI state allowed | `components/ui`, `lib/utils`, `types`, `const` |
| `components/ui/` | shadcn/ui, owned by this repo and already customised (`variant="primary"`) | `lib/utils` |
| `hooks/<domain>/` | TanStack Query hooks, one file per domain | `apis`, `stores`, `lib` |
| `apis/<domain>.ts` | One `<domain>Api` object per backend module, no logic | `lib/base-api.*`, `types` |
| `services/` | Server-side reads wrapped in React `cache()` | `apis` |
| `stores/` | Zustand, for client state only | `types`, `const` |
| `lib/` | Axios clients, query client, cookies | |
| `types/`, `const/` | Types only; enums and constants | |

A component that needs data is a feature. A server response belongs in TanStack Query, never in Zustand or `useState`; the signed-in user in `useAuthenStore` is the one exception.

## Data

- `apiServicePublic` for `@Public()` endpoints and server code. `apiServicePrivate` for the rest: it reads `sessionStorage`, so it works only in the browser. `apiServicePrivateUploadFile` for `FormData`.
- Only `lib/` creates Axios instances.
- The payload is at `res.data.result`. Lists are `{ items, page, total, limit }`.
- A query key contains every value the query depends on: `["comment", blogId]`, not `["comment"]`.
- In hooks, take the client from `useQueryClient()`. After a mutation, invalidate every list and detail it changes.
- Every mutation reports failure with `toast.error(err.response?.data?.message ?? "<Vietnamese fallback>")`. `err.response` is undefined when the network fails. Do not leave `onError` empty.
- Forms use `react-hook-form` with a `zod` schema and `zodResolver`. Copy the shape of `features/dashboard/category/DialogCategory.tsx`.

## Rendering

- Pages are Server Components. Put `"use client"` on the smallest part that needs state or events, not on the page.
- `params` and `searchParams` are promises: `await` them.
- A page that fetches without reading `params`, `searchParams` or cookies is frozen at build time. Set `revalidate` when its data changes.
- Use `next/image` for content images, and add any new remote host to `next.config.ts`.
- Never pass user-written HTML to `dangerouslySetInnerHTML` unless it was sanitized on the server.

## Style

- Import with `@/` or `./`. ESLint rejects `../`.
- Import order: packages, then `import type`, then `@/` and `./`, with a blank line between groups.
- `src/types/` holds only `type` and `interface`; ESLint rejects anything else there.
- Components and their files are PascalCase, hooks are `useX`. Follow the neighbouring file for quotes. Indent with 2 spaces.
- Do not add `any`. Existing `err: any` handlers are not a pattern to copy: use `AxiosError<{ message: string }>`.
- Style with Tailwind classes and the tokens in `src/styles/theme.css`. Tailwind 4 has no `tailwind.config`.
