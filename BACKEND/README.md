# ⚙️ Backend — Blog Platform

Built with **NestJS**, **TypeORM**, **PostgreSQL**, **Redis**, and **JWT**.

The backend is architected around NestJS's module system, with a strong emphasis on separation of concerns, predictable response contracts, observability, and security. Every layer has a deliberate purpose.

---

## 🗂️ Folder Structure

```
BACKEND/
├── src/
│   ├── modules/                  # Feature modules (one per domain)
│   │   ├── auth/                 # AuthModule: login, register, OAuth, token refresh
│   │   ├── users/                # UsersModule: profile CRUD, role management
│   │   ├── posts/                # PostsModule: blog post CRUD, pagination, filtering
│   │   ├── comments/             # CommentsModule: single-level comment system
│   │   ├── likes/                # LikesModule: like/unlike, most liked posts
│   │   ├── tags/                 # TagsModule
│   │   ├── categories/           # CategoriesModule
│   │   └── upload/               # UploadModule: image handling, static serving
│   │
│   ├── common/
│   │   ├── decorators/           # Custom decorators: @CurrentUser, @Public, @Roles
│   │   ├── filters/              # Global exception filter (maps exceptions → standard response)
│   │   ├── guards/               # JwtAuthGuard, RolesGuard, RefreshTokenGuard
│   │   ├── interceptors/         # LoggingInterceptor, TransformInterceptor
│   │   ├── pipes/                # Validation pipes
│   │   └── response/             # Shared response helpers (see Response Convention below)
│   │
│   ├── config/                   # Configuration modules (database, redis, jwt, throttle)
│   ├── database/
│   │   ├── entities/             # TypeORM entities
│   │   ├── migrations/           # Database migrations
│   │   └── seeders/              # Seed data (users, posts, categories, tags)
│   └── main.ts
```

> **Philosophy:** Domain logic never leaks across modules. Each module owns its own entities, services, and controllers. Cross-module communication is done via injected services — not direct database queries from foreign modules.

---

## 📐 Response Convention

All API responses follow a consistent envelope structure. Standardized via shared helper functions — controllers never construct raw response objects:

### Success
```json
{
  "success": true,
  "data": { ... },
  "message": "Post created successfully"
}
```

### Paginated
```json
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 87,
    "totalPages": 9
  }
}
```

### Error
```json
{
  "code": "ACCESS_TOKEN_EXPIRED",
  "message": "Phiên đăng nhập đã hết hạn",
  "requestId": "5b0c1f0e-7d0a-4a53-9f0e-0f8f3a0f6c1d"
}
```

An **ErrorFilter** gives every failed request this body, also when the failure was not expected. In that case the reason is in the server log, next to the `requestId`.

---

## 🔐 Authentication — AT + RT Strategy

### Access Token (AT)
- Short-lived (15 minutes)
- Sent as `Authorization: Bearer <token>` header
- Validated by `JwtAuthGuard` on every protected route
- Never stored in the database, so it keeps working until it expires, also after logout

### Refresh Token (RT)
- One for each signed-in browser, valid for 30 days from the login
- Stored **hashed** in the `sessions` table, one row per browser. To sign everybody out, empty that table
- Sent via **HttpOnly cookie** — inaccessible to JavaScript. A second, readable cookie `signedIn` tells the frontend that there is a session
- Both cookies need HTTPS. Without it browsers drop them, except on `http://localhost`
- `POST /refresh` issues a new AT, and replaces the RT at most every 30 seconds. The one before it still works, in case the answer was lost. An older one may be stolen, so it ends the session
- `POST /logout` deletes the session of this browser and clears both cookies

### Google login
- Off until `GOOGLE_CLIENT_ID` is set. The [frontend README](../FRONTEND/README.md) says where to get it
- Google's button gives the browser an **ID token**. `POST /google-login` checks its signature with Google's public keys, that it was made for this site, that it has not expired, and that Google has verified the email
- The user is found by the id of the Google account (`users.googleId`), because its email can change. The first login creates the user as a `blogger`
- An email that is registered with a password gets a 409. Nobody has checked that this email belongs to whoever chose the password
- From there on it is the same session as after a login with a password

---

## ❤️ Likes

- One row in `blog_likes` for each user and post. To like a post twice is the same as once
- `GET /blogs/popular` lists the ten most liked posts. `GET /blogs/hot/day` lists the ones with the most likes within the last day, and `week`, `month` and `year` work the same way
- Redis remembers the ids of such a list for five minutes. While Redis is down, every request asks PostgreSQL

---

## 🖼️ Images

- PNG, JPEG and WebP, up to 5 MB and 25 megapixels. The server looks at the content of a file, not at its name
- Every image is stored as WebP with at most 1920 pixels on each side, without what a camera adds, such as the place
- The files are in `public/images` and nowhere else. `docker-compose.prod.yml` keeps this folder in a volume and copies it every night. Any other setup needs one at `/app/public/images` too, or every new container starts without images. The server runs as user 1000, so give it a volume from before with `chown -R 1000:1000`
- Earlier versions also had a copy in PostgreSQL. The first start of this version writes the files that are missing in the folder and then deletes that copy, so stop the earlier version and attach the volume before

---

## 🪵 Logger

Uses NestJS's built-in logger, extended with a custom **LoggingInterceptor** that logs:
- Incoming request: method, URL, IP, user ID (if authenticated)
- Outgoing response: status code, duration (ms)
- All errors: stack trace in development, sanitized message in production

Log format is structured (JSON in production) for easy ingestion into log aggregation tools (Datadog, CloudWatch, etc.).

```
[2024-01-15 10:23:45] INFO  GET /api/posts 200 43ms
[2024-01-15 10:23:46] INFO  POST /api/posts 201 87ms | userId: 42
[2024-01-15 10:23:47] ERROR POST /api/auth/login 401 12ms — Invalid credentials
```

---

## 🛡️ Rate Limiting

`@Throttle(name, limit, minutes)` on a route counts its requests in Redis, so all servers share the numbers. Over the limit, the answer is a 429 that says how long to wait.

| What | Limit | Counted for |
|------|-------|-------------|
| Wrong passwords. The right one starts the count again | 10 in 15 minutes | the account |
| Login, register and Google login together | 100 in 15 minutes | the address |
| `POST /refresh` | 600 in 15 minutes | the address |
| New and changed comments together | 10 in a minute | the user |
| Images and posts together, because a post can bring a cover | 30 in 15 minutes | the user |

- The first limit also stops the owner of the account, but only from logging in again. Browsers that are signed in stay so.
- While Redis is down, nobody is kept out.
- The address of a visitor comes from the `X-Forwarded-For` header, which is believed only when it is sent by a server in the same private network. In production, Caddy writes this header itself and ignores what a visitor sent. Without a proxy that does this, visitors can write their own.

---

## 🩺 Health and Stop

- `GET /health/live` answers 200 while the server runs. Without this answer, restart it
- `GET /health/ready` answers 200 when PostgreSQL answers within 3 seconds, and otherwise 503. A restart of the server does not help then
- Docker stops the server with `SIGTERM`, and a terminal with Ctrl+C. It then takes no new connections, answers the requests it has and exits. After 8 seconds it gives up, because Docker kills it after 10

---

## 🔒 Security Headers

- `helmet` sets them for every answer, in `src/app.setup.ts`
- Pages on another address may embed the images, but nothing else
- `Strict-Transport-Security` comes from the `Caddyfile`, which provides HTTPS. Browsers get the answers of the API from the address of the website, so here it would force HTTPS on the whole site
- Nothing is compressed here. Caddy does it in production, and Next.js in development

---

## 🌱 Database Seeder

Running `docker-compose up` seeds the database automatically on first startup.

Seed data includes:
- 1 Admin account
- 20 Blogger accounts
- Sample categories & tags
- 50+ blog posts with realistic content
- Sample comments and likes

The seeder only fills an empty database. Restarting the backend never changes existing data.

```bash
# Run seeder manually (skipped when the database already has users)
npm run seed

# Delete all data and seed again (refuses to run when NODE_ENV=production)
npm run db:reset

# Clean the HTML of posts saved before the API did this itself. Once per database.
npm run db:sanitize-posts

# Move likes to PostgreSQL that an earlier version kept in Redis. Once per database, after the first start of this version.
npm run db:import-likes

# The last two in the production image, which has no build tools
node dist/database/sanitize-posts.js
node dist/database/import-likes.js
```

---

## 🗄️ TypeORM

- Only migrations change the tables. The server, `npm run seed` and `npm run db:reset` run the pending ones when they connect
- After changing an entity, stop the server and run `npm run migration:generate -- src/database/migrations/<Name>`. Read the new migration before you start the server again, because that runs it
- A version from before the migrations removes columns and indexes that it does not know when it opens the database. To repair that, run `DELETE FROM migrations WHERE name NOT LIKE 'ReplaceTokensWithSessions%'` and start the server. The other migrations can run twice
- Repository pattern: services inject TypeORM repositories, never query the DB directly from controllers

---

## 🔧 Environment Variables

Copy [`.env.example`](.env.example) to `.env` and fill it in. The server checks the values when it starts. It stops with one message that names everything missing or wrong.

---

## 🚀 Run Locally

```bash
npm install
npm run start:dev     # Development (watch mode)
npm run build         # Production build
npm run start:prod    # Production
npm run seed          # Seed an empty database
npm run test:e2e      # Test the API. Needs PostgreSQL and Redis, uses its own database
```

---

## 📊 API Contract

The code generates the OpenAPI document. With the server running:

- Swagger UI: http://localhost:3088/docs
- Document: http://localhost:3088/docs-json

Both are off when `NODE_ENV=production`. `npm run openapi` writes the same document to `openapi.json` without a database.

When you add or change a route:

1. Describe the response as a class in `dto/<name>.dto.ts`. The Swagger compiler plugin reads `*.dto.ts`, so plain fields need no decorator.
2. Put `@ApiResult(BlogDto)`, `@ApiResult([BlogDto])` or `@ApiResult(Boolean)` above `@Get()` or `@Post()`. The build fails when the route returns something else.
3. Add `@ApiParam` or `@ApiQuery` with `type: Number` for numbers, because the handlers receive strings.
4. Run `npm run api:gen` in `FRONTEND` and commit the result. CI fails when it is out of date.

`@Public()` also marks the route as public in the document, and the frontend picks its HTTP client from that.
