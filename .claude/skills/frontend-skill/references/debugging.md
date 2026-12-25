# Debugging

Start with the failing request in the network panel: URL, status, body. Then find the symptom here. React Query Devtools is already mounted in `provider/react-provider.tsx`.

| Symptom | Likely cause | Check |
|---|---|---|
| Data belongs to another record | The query key lacks the id | Devtools: one entry shared by two records |
| Data does not change after a save | The mutation invalidates a key no query uses | Compare the keys in `hooks/` |
| Data does not change until the next build | The page is static | `next build` marks it `○`; set `revalidate` |
| 400 "property X should not exist" | The form sends a field the DTO does not declare | The backend DTO |
| 400 for an optional field | `FormData` sent the text `"undefined"` | The request payload |
| 500 "Có lỗi xảy ra, vui lòng thử lại sau" | The backend failed for a reason it does not send | Its log: search for the `requestId` of the response |
| A field is always `undefined` | The type declares it but the API does not return it | The real response, then the mismatch table in `.claude/rules/api-contract.md` |
| `Cannot read properties of undefined (reading 'data')` in `onError` | The network failed, so `err.response` is missing | Use `err.response?.data?.message` |
| `sessionStorage is not defined` | The private client ran on the server | Move the call to a hook, or use a public endpoint |
| Works in the browser, fails while rendering on the server | The server uses `INTERNAL_API`, the browser `NEXT_PUBLIC_BASE_API` | Both variables; `blog_backend` resolves only inside Docker |
| 403 "Địa chỉ gọi API không được phép" | The origin is not in the backend's `CORS_ORIGINS` | A request without an `Origin` header is accepted, so `curl` does not reproduce it |
| The user is empty after a reload | The page is under `(blank)`, which does not mount `UserHydrator`, or the tab has no `accessToken` | The route group, then `sessionStorage` |
| Hydration warning | Dates, `window` or storage read during render | Move the read into an effect |

Remove any logging you added, and never log a token.
