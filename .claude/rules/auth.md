---
paths:
  - "BACKEND/src/modules/auth/**"
  - "BACKEND/src/common/guard/**"
  - "BACKEND/src/**/*.controller.ts"
  - "BACKEND/src/**/*.gateway.ts"
  - "FRONTEND/src/lib/**"
  - "FRONTEND/src/hooks/auth/**"
  - "FRONTEND/src/middleware.ts"
---

# Auth and access

- The backend decides access. Frontend middleware and hidden buttons only improve navigation.
- Identity comes from a token whose signature was verified. `jwtService.decode()` verifies nothing, so never base a decision on it.
- Any failure while checking a token ends in an exception. A `catch` that falls through grants access.
- A route that changes data needs an owner check or an admin check, on top of the login. Do the owner check in the service, against the stored row.
- `@Roles(ROLES.ADMIN)` on a route or controller is enforced by `RolesGuard`, which is global and reads the role from the database on every request. Any other decorator is only metadata until a guard reads it.
- Public reads return published posts only.
- A user of Google login is found by `googleId`. An email that Google confirms never opens an account that has a password.
- Login gives the same answer, after the same time, for a wrong password and for an email without an account.
- Never log tokens, passwords or hashes, and never put a secret in a tracked file.
- The access token stays in memory, never in `localStorage` or `sessionStorage`. Only the backend sets and clears the refresh token, in its `httpOnly` cookie, and no answer contains it.
- A route that reads this cookie is a `POST`. The browser sends the cookie with a link on another site, but not with a `POST` from there.
- `FRONTEND/src/middleware.ts` passes `/api` on with all headers. A path must never be able to choose the host.

To verify a change here, send real requests for all of these: no token, a malformed token, an expired token, another user's token, the owner's token and an admin's token. Report the status code of each. `BACKEND/test/access.e2e-spec.ts` does this for every route that changes data, so add a new one there.
