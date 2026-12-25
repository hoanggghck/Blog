# Login and tokens, as built

Check the code before relying on this page, because this area is due to be redesigned.

| Piece | Where |
|---|---|
| Access token | `sessionStorage`, key `accessToken`, so each tab has its own |
| Refresh token | `httpOnly` cookie, read and written by the Server Actions in `lib/cookies.ts` |
| Signed-in user | `useAuthenStore`, filled by `app/(full)/UserHydrator.tsx` through `useGetUser()` |
| Request headers and refresh | `lib/base-api.private.ts` |
| Login, register, Google, logout | `hooks/auth/useAuth.ts` |
| Redirect for `/dashboard` | `src/middleware.ts`, which only checks that the cookie exists |

## What the private client does

| Response | Action |
|---|---|
| 401 with `code: "ACCESS_TOKEN_EXPIRED"` | Renews both tokens, then repeats the request once |
| Any other 401 | Forgets the tokens and the user, shows a toast and goes to `/login` |
| 403 | Goes to `/` |
| No access token yet, as in a new tab | Renews both tokens first. Without a cookie the request is rejected without a `response` |

- All requests in a tab share one `/refresh` call, because the backend ends a session whose refresh token arrives twice. When that call answers 401, the user goes to `/login` as above. After any other failure the tokens stay. The waiting requests are rejected in both cases.
- `UserHydrator` is mounted in the `(full)` and `(onlyHeader)` layouts. Under `(blank)`, after a reload, the store holds its empty initial user.
- `GoogleOAuthProvider` is mounted only in `(blank)`, and only when `NEXT_PUBLIC_GOOGLE_CLIENT_ID` is set. `useAuthGoogle()` fails without it. `next.config.ts` keeps it empty for now, which hides Google login.
- `navigateTo()` works outside React because `RouterProvider` registers the router. In a component, use `useRouter()`.

## An action that needs login

Wrap it with `useDialog()` from `provider/dialog-login-provider.tsx`:

```tsx
const { openDialog } = useDialog();
<Button onClick={() => openDialog(handleSubmit)}>Bình luận</Button>
```

With a token in the tab it runs the callback at once. Without one it shows the login prompt and drops the callback.

## When you change this flow

1. Keep login, register, Google login and refresh in step: each stores both tokens.
2. Logout and an ended session clear the token, the cookie and the store. When the store loses its user, `provider/react-provider.tsx` drops the cached `["userInfo"]` query. Other cached private queries belong there too.
3. Test in a browser: login, reload, an expired access token, several requests at once while it is expired, two tabs, and logout.
