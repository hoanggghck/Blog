# Login and tokens, as built

| Piece | Where |
|---|---|
| Address of the API | `/api` on the frontend's own address. `src/middleware.ts` passes it on to the backend at `INTERNAL_API` |
| Access token, 15 minutes | `useAuthenStore`, only in memory. Each tab has its own, and a reload loses it |
| Refresh token, 30 days | `httpOnly` cookie `refreshToken`, set and cleared by the backend alone |
| Is there a session? | Cookie `signedIn`, which comes and goes with the one above. Read by `hasSession()` in `lib/session.ts` and by the middleware |
| Signed-in user | `useAuthenStore`, filled by `app/(full)/UserHydrator.tsx` through `useGetUser()` |
| Request headers and renewal | `lib/base-api.private.ts`, with `renewAccessToken()` from `lib/session.ts` |
| Login, register, Google, logout | `hooks/auth/useAuth.ts` |
| Redirect for `/dashboard` | `src/middleware.ts`, which only checks that `signedIn` exists |

## What the private client does

| Response | Action |
|---|---|
| 401 with `code: "ACCESS_TOKEN_EXPIRED"` | Gets a new access token, then repeats the request once |
| Any other 401 | Forgets the token and the user, shows a toast and goes to `/login` |
| 403 | Goes to `/` |
| No access token yet, as after a reload | Gets one first. Without a session the request is rejected without a `response` |

- All requests in a tab share one `/refresh` call. When it answers 401, the backend has cleared the cookies and the user goes to `/login` as above. After any other failure the session stays. The waiting requests are rejected in both cases.
- When a page loads, `useGetUser()` gets the access token itself. If the session is over, it says nothing and the page stays that of a guest.
- `UserHydrator` is mounted in the `(full)` and `(onlyHeader)` layouts. Under `(blank)`, after a reload, the store holds its empty initial user.
- `GoogleOAuthProvider` is mounted only in `(blank)`, and only when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set. `useAuthGoogle()` fails without it. `next.config.ts` keeps it empty for now, which hides Google login.
- `navigateTo()` works outside React because `RouterProvider` registers the router. In a component, use `useRouter()`.

## An action that needs login

Wrap it with `useDialog()` from `provider/dialog-login-provider.tsx`:

```tsx
const { openDialog } = useDialog();
<Button onClick={() => openDialog(handleSubmit)}>Bình luận</Button>
```

With a session it runs the callback at once. Without one it shows the login prompt and drops the callback.

## When you change this flow

1. Login, register and Google login all end in `startSession()`.
2. When the store loses its user, `provider/react-provider.tsx` empties the whole query cache. JavaScript cannot remove the cookies, so after a failed logout the user is still signed in.
3. Test in a browser: login, reload, a new tab, an expired access token, several requests at once while it is expired, a second browser, and logout.
