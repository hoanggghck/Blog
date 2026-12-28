# 📝 Blog Platform — Fullstack

A full-stack blog web application with a clearly separated Frontend and Backend, built for scalability and long-term maintainability.

---

## 🧱 Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Frontend | Next.js (App Router)    |
| Backend  | NestJS (REST API)       |
| Database | PostgreSQL              |
| Cache    | Redis                   |

---

## 🚀 Getting Started

### Prerequisites

- [Docker](https://www.docker.com/get-started) & Docker Compose

### Run everything (one command)

```bash
docker-compose up --build
```

| Service    | URL                   |
|------------|-----------------------|
| Frontend   | http://localhost:3000 |
| Backend    | http://localhost:3088 |
| PostgreSQL | localhost:5432        |
| Redis      | localhost:6379        |

> Seed data is automatically imported on first startup.

The passwords have defaults that are fine on your own machine. To set your own, copy `.env.example` to `.env` first. All four accept connections only from this machine.

### Sample accounts

| Role    | Email             | Password |
|---------|-------------------|----------|
| Admin   | admin@test.com    | 123456   |
| Blogger | john@test.com     | 123456   |
| Blogger | michael@test.com  | 123456   |
| Blogger | david@test.com    | 123456   |

> 17 additional blogger accounts are available with the format `{name}@test.com` / `123456`: james, robert, william, daniel, joseph, thomas, charles, christopher, andrew, joshua, ryan, nathan, kevin, brian, eric, steven, adam.

### Run individual services

```bash
# Frontend only
docker-compose up --build frontend

# Backend only
docker-compose up --build backend

# Database & Redis only
docker-compose up db redis

# Install the packages again after package.json changed
docker-compose run --rm backend npm ci
docker-compose run --rm --no-deps frontend npm ci
```

### Stop & clean up

```bash
# Stop services
docker-compose down

# Stop and remove all data (database, redis volumes)
docker-compose down -v
```

---

## 🌍 Production

`docker-compose.prod.yml` runs the website on one server. Only [Caddy](https://caddyserver.com/) can be reached from the internet. It gets the HTTPS certificate and renews it, passes `/api` and `/images` to the backend, and everything else to the frontend.

1. On a server with Docker and 2 GB of memory, open the ports 80 and 443. Building the frontend takes about 1 GB of that. If `docker-compose.yml` runs there, stop it with `docker compose down`. Give your domain an A record for the server, but no AAAA record: Docker hides the addresses of visitors who use IPv6, so the rate limits would count all of them as one.
2. Copy `.env.example` to `.env`. Remove the `#` from `COMPOSE_FILE` and `SITE_ADDRESS`, write your domain, and fill in `JWT_SECRET` and `DB_PASS`. From then on, every `docker compose` command in this folder uses the production setup.
3. Run `docker compose up -d --build`. After a `git pull`, the same command starts the new version, and the backend updates the database. The old versions stay on the disk until you run `docker system prune`.
4. The website starts empty, without the sample accounts and without the data of `docker-compose.yml`. Register on it, then make your account the admin:

   ```bash
   docker compose exec db psql -U postgres -d blogdb -c "UPDATE users SET \"roleId\" = 1 WHERE email = 'you@example.com'"
   ```

Everything that people write and upload is in the volumes `blog-production_postgres_data` and `blog-production_images`. `docker compose down -v` deletes them, but not the copies in `backups/`.

To try it on your own machine, use `SITE_ADDRESS=blog.localhost`. The browser then warns about the certificate, because Caddy signs it itself.

### Backups

Every night, the service `backup` copies the database and the images to a new folder such as `backups/2026-12-28_00-03-10`, and deletes the copies older than two weeks. An image that is in several copies takes space only once. Without a copy from the last two days, `docker compose ps` shows the service as unhealthy, and `docker compose logs backup` says why.

- **Take copies to another computer**, because these are lost together with the server: `scp -r you@blog.example.com:Blog/backups/2026-12-28_00-03-10 .`. Keep them private, because they hold the email address and the password hash of everybody.
- **Make a copy now**, for example before an update: `docker compose exec backup backup now`
- **Go back to a copy.** This replaces the database, so make a copy of the present one first. On a new server, follow the steps 1 to 3 above and put the copy into `backups/`.

  ```bash
  docker compose exec backup backup restore 2026-12-28_00-03-10
  docker compose restart backend frontend
  ```

---

## ✅ Features

### 🔐 Authentication & Security
- **Access Token (AT) + Refresh Token (RT)** strategy — AT is short-lived for each request; RT is long-lived, stored in DB, used to silently renew AT without forcing re-login. Supports token revocation on logout.
- **Google OAuth2** login integration
- **Rate limiting** per IP/user to prevent brute force and API abuse

### 📋 CRUD
- Blog posts, Users, Tags, Categories

### 🖼️ Image Upload
- PNG, JPEG and WebP up to 5 MB, stored as WebP in a folder of the backend and served from there

### 💬 Comments
- Single-level comment system on blog posts

### ❤️ Likes
- Like / unlike blog posts
- Lists of the most liked posts, of all time or of the last day, week, month or year

---

## 🗂️ Project Structure

```
.
├── FRONTEND/           # Next.js App → see FRONTEND/README.md
├── BACKEND/            # NestJS App  → see BACKEND/README.md
├── docker-compose.yml       # On your own machine
├── docker-compose.prod.yml  # On a server
├── Caddyfile                # The way into the website on a server
├── backup.sh                # Copies the data of the server every night
└── backups/                 # The copies
```

> Detailed documentation for each service is maintained in its own README.

---

## 🎨 Frontend

Built with **Next.js App Router**, **Tailwind CSS**, **shadcn/ui**, **React Query**, and **Zustand**.

Key highlights: AT/RT auto-refresh via Axios interceptor, SSR for SEO-critical pages, CSR for interactive UI.

→ **See [FRONTEND/README.md](./FRONTEND/README.md) for full details.**

---

## ⚙️ Backend

Built on **NestJS** with **TypeORM**, following a clean module-based architecture.

Key highlights: AT/RT auth flow, Redis caching, image upload, OAuth2, request/response logging, and database seeding.

→ **See [BACKEND/README.md](./BACKEND/README.md) for full details.**

---

## 🧹 Code Quality

- Custom **ESLint rules** enforcing naming conventions, import ordering, and per-folder export constraints (e.g. `types/` folder only allows `interface` / `type` exports)
- Consistent codebase structure for easier code review and team onboarding