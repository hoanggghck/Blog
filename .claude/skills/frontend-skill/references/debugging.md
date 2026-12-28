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
| `Not signed in` | The private client ran on the server, or for a guest | Move the call to a hook, or wrap the action in `openDialog()` |
| Every call to `/api` answers 500 "Internal Server Error" | The frontend cannot reach the backend | `INTERNAL_API`; `blog_backend` resolves only inside Docker |
| Every call to `/api` answers 404 | `node_modules` still has Next.js 15, which does not know `src/proxy.ts` | `npx next --version`, then `npm ci`. For Docker, README.md has the command |
| In development, the page shows but no button reacts | The address is not `localhost`, so Next.js refuses the connection it needs | The log of `npm run dev` names the address to add to `allowedDevOrigins` |
| 403 "Địa chỉ gọi API không được phép" on every `POST` | The address in the browser is not in the backend's `CORS_ORIGINS` | A request without an `Origin` header is accepted. Browsers send none for a `GET` on the same address, and `curl` never does |
| Login succeeds, but the page stays that of a guest | The address is `http://` and not `localhost`, so the browser drops the cookies | Use HTTPS, or `http://localhost` |
| The user is empty after a reload | The page is under `(blank)`, which does not mount `UserHydrator`, or the session is over | The route group, then the answer of `/api/refresh` |
| Hydration warning | Dates, `window` or storage read during render | Move the read into an effect |

Remove any logging you added, and never log a token.
