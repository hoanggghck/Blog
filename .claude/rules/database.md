---
paths:
  - "BACKEND/src/**/*.entity.ts"
  - "BACKEND/src/database/**"
  - "BACKEND/src/config/connections.ts"
  - "docker-compose.yml"
---

# Database

- Only migrations change the tables. The app, the seeder and `db:reset` run the pending ones when they connect. A script for a database in use connects with `connectBesideServer`, which leaves them to the app.
- After changing an entity, stop the dev server and run `npm run migration:generate -- src/database/migrations/<Name>`. In watch mode the server runs a new migration at once.
- Read a generated migration before you start the app. A new type or length, and a rename together with another change, come out as a drop and an add, which loses the data. Rewrite that as `ALTER COLUMN ... TYPE` or `RENAME COLUMN`.
- Do not edit a migration that is on `main`. Databases have run it already, so add another one.
- Postgres holds the truth. Whatever lives only in Redis must be safe to lose.
- State `nullable` and `onDelete` on every relation, and make them agree: `SET NULL` needs a nullable column.
- Add an index for each new column that a list filters or sorts by.
- Several writes that belong together run in one transaction.
- In lists, load only the columns shown and always page the query.
- Seeds hold sample data only, never real accounts or secrets.
