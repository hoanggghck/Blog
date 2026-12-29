---
prefix: USER
status: draft
paths:
  - BACKEND/src/modules/user
  - BACKEND/src/modules/role
  - FRONTEND/src/features/dashboard/user
  - FRONTEND/src/hooks/user
---

# User management

## Purpose

An admin sees who has an account and can correct or remove one.

## Access

| Route or screen | Who |
|---|---|
| `GET /user`, `GET /user/:id`, `PATCH /user/:id`, `DELETE /user/:id` | Admin |
| Dashboard tab "Người dùng" | Admin |

## Behaviour

- Status is 1 normal, 2 banned or 3 deleted in the backend. The table shows "Kích hoạt", "Cấm" and "Vô hiệu hóa".
- The roles `admin` and `blogger` come from the seed. No route manages them.
- `PATCH` takes the username and the email, both required.
- Password hashes never leave the backend.
- Deleting a user ends all their sessions and deletes their comments and likes.

## Acceptance criteria

- **USER-01** `GET /user` returns accounts in pages of 10 with name, email, role, status and creation date.
- **USER-02** A blogger gets 403 on every route here, and a guest gets 401.
- **USER-03** The table shows a page of accounts, and the paging buttons load the others.
- **USER-04** `PATCH /user/:id` changes that user only.
- **USER-05** An email that belongs to someone else gives 409 with "Email đã tồn tại".
- **USER-06** An id that does not exist gives 404 with "Không tìm thấy người dùng".
- **USER-07** Deleting a user without posts removes the account.
- **USER-08** Deleting a user who has posts gives 409 with "Không thể xóa người dùng đang có bài viết", and the account stays.

## Known gaps

- The table cannot change or delete an account. Only the API can.
- When the list cannot be loaded, the table shows no users and no message.
- No route bans a user, although login respects the status.
- `PATCH` and `DELETE` answer with a sentence as `result` instead of data.

## Out of scope

- A profile page where users change their own data.
