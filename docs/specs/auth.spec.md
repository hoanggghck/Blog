---
prefix: AUTH
status: draft
paths:
  - BACKEND/src/modules/auth
  - BACKEND/src/common/guard
  - BACKEND/src/common/throttle
  - BACKEND/src/utils/token.util.ts
  - BACKEND/src/jwt.module.ts
  - FRONTEND/src/app/(blank)
  - FRONTEND/src/app/(full)/UserHydrator.tsx
  - FRONTEND/src/features/auth
  - FRONTEND/src/components/auth
  - FRONTEND/src/hooks/auth
  - FRONTEND/src/lib/base-api.private.ts
  - FRONTEND/src/lib/session.ts
  - FRONTEND/src/proxy.ts
  - FRONTEND/src/provider/dialog-login-provider.tsx
  - FRONTEND/src/components/dialog/DialogRequestLogin.tsx
  - FRONTEND/src/stores/useAuthenStore.ts
---

# Accounts and sessions

## Purpose

A visitor creates an account or signs in, stays signed in while they use the site, and signs out. Other features ask this one who the user is and what they may do.

## Access

| Route or screen | Who |
|---|---|
| `POST /register`, `POST /login`, `POST /google-login` | Everyone |
| `POST /refresh`, `POST /logout` | Everyone. They use only the session cookie |
| `GET /info` | Signed in |
| `/login`, `/register` | Everyone |
| `/dashboard` | Redirects to `/login` without a session cookie |

## Behaviour

- An access token lives 15 minutes. A session lives 30 days from the login, and renewing the token does not extend it.
- The refresh token is in an `httpOnly` cookie, which the page cannot read. No answer contains it. The access token is only in the memory of the page, so each tab gets its own after a reload.
- Every browser has its own session. A user can be signed in on several, and logging out ends only the session of that browser.
- Renewing replaces the refresh token, but at most every 30 seconds, so that tabs that renew together get the same one. The previous one keeps working, because the answer with the new one can get lost. One that is older ends the session, because it may have been stolen.
- Status codes: 401 for a missing or invalid token, 403 for a missing right. An expired access token is a 401 with the code `ACCESS_TOKEN_EXPIRED`.
- The login goes by email, whatever its capital letters. The username is only shown, and two users can have the same.
- Roles are `admin` and `blogger`. The role is read from the database on each request that needs it, so a change takes effect at once. A new account is a blogger.
- An account is locked when its status is banned or deleted, or when it is not active.
- Limits in 15 minutes: 100 logins and registrations together for each address, 10 wrong passwords for each email, 600 renewals for each address. More gives 429 with the number of minutes to wait.
- Google login exists only where a client ID is configured in both apps. It never opens an account that has a password, even when the email is the same.

## Acceptance criteria

Register:

- **AUTH-01** A new email with a username and a password of 6 or more characters gives 201 and an access token, sets the session cookie, and the account has the role `blogger`.
- **AUTH-02** An email that is already used gives 409 with "Email đã tồn tại".
- **AUTH-03** After registering on the site, the visitor is signed in and sees the home page.
- **AUTH-04** An empty username, an invalid email or a short password shows a Vietnamese message at that field, and no request is sent.
- **AUTH-05** When the API cannot be reached, registering shows "Đăng ký thất bại".

Login and logout:

- **AUTH-06** The right email and password sign the user in, and the site returns to the previous page.
- **AUTH-22** Logging in on a login page that was opened directly leads to the home page. _(gap)_
- **AUTH-07** A wrong password shows "Email hoặc mật khẩu không đúng" and the visitor stays on the login page. An email without an account gives the same answer.
- **AUTH-08** A locked account with the right password gets 403 with "Tài khoản đã bị khóa".
- **AUTH-09** Logging out makes the user a guest and removes the session cookie, also when the access token has expired.
- **AUTH-10** After logging out, the old refresh token gives 401.
- **AUTH-23** When the API cannot end the session, the user stays signed in and sees "Đăng xuất thất bại, vui lòng thử lại".
- **AUTH-11** While the login or register request runs, its button is disabled. _(gap)_
- **AUTH-24** After 10 wrong passwords for one email in 15 minutes, the next try gives 429, from whatever address and also with the right password.

Google login, where it is configured:

- **AUTH-25** The first login with a Google account creates an account with the role `blogger` and signs the user in. The next login opens the same account.
- **AUTH-26** A Google account whose email belongs to an account with a password gives 409 with a message to use the password.
- **AUTH-27** A Google token that is forged, expired or made for another site gives 401.

Sessions:

- **AUTH-12** A request without a token, or with a malformed one, gives 401 on every route that is not public.
- **AUTH-13** An expired access token gives 401 with the code `ACCESS_TOKEN_EXPIRED`, and the site renews it and repeats the request without the user noticing.
- **AUTH-14** Several requests of a tab that meet an expired token at the same time cause one call to `/refresh`.
- **AUTH-15** A refresh token older than the previous one gives 401 and ends its session, and no other one.
- **AUTH-16** An access token does not work as a refresh token, and a refresh token does not work as an access token.
- **AUTH-17** When a request finds that the session has ended, the user sees one message, becomes a guest and lands on `/login`.
- **AUTH-18** Reloading a page keeps the user signed in.
- **AUTH-21** A new tab shows the user as signed in on every page.
- **AUTH-28** Logging in on a second browser leaves the first one signed in.
- **AUTH-29** Logging in again in the same browser ends its former session.
- **AUTH-30** Opening the site after the session has ended shows the page of a guest, without a message.

Roles and prompts:

- **AUTH-19** A blogger who calls an admin route gets 403.
- **AUTH-20** A guest who starts an action that needs an account sees the dialog "Yêu cầu đăng nhập!".

## Known gaps

- AUTH-11: the login button is free again at once, and the register button is never disabled.
- AUTH-22: the browser goes back to whatever was open before, such as an empty tab or another site.
- "Quên mật khẩu?", the terms and the privacy links lead nowhere, and the GitHub and Twitter buttons on the register page do nothing.

## Out of scope

- Resetting a password and confirming an email address.
- Changing a role or a status. No screen or route does this.
