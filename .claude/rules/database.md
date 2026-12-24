---
paths:
  - "BACKEND/src/**/*.entity.ts"
  - "BACKEND/src/database/**"
  - "BACKEND/src/database.module.ts"
  - "docker-compose.yml"
---

# Database

- The schema follows the entities (`synchronize: true`), so saving an entity file while the dev server runs alters the database at once. Renaming a column drops the old one with its data. Say so before making such a change.
- Once migrations exist, change the schema only through a migration.
- Postgres holds the truth. Whatever lives only in Redis must be safe to lose.
- State `nullable` and `onDelete` on every relation, and make them agree: `SET NULL` needs a nullable column.
- Add an index for each new column that a list filters or sorts by.
- Several writes that belong together run in one transaction.
- In lists, load only the columns shown and always page the query.
- Seeds hold sample data only, never real accounts or secrets.
