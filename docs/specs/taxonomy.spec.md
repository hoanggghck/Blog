---
prefix: TAX
status: draft
paths:
  - BACKEND/src/modules/category
  - BACKEND/src/modules/tag
  - FRONTEND/src/app/(full)/category
  - FRONTEND/src/components/category
  - FRONTEND/src/features/dashboard/category
  - FRONTEND/src/features/dashboard/tag
  - FRONTEND/src/hooks/category
  - FRONTEND/src/hooks/tag
  - FRONTEND/src/services/tag.ts
---

# Categories and tags

## Purpose

Readers browse posts by category. Admins keep the lists of categories and tags in order.

## Access

| Route or screen | Who |
|---|---|
| `GET /category`, `GET /tag`, `GET /blog/count-category` | Everyone |
| `GET /category/:id`, `GET /tag/:id` | Signed in |
| `POST /category`, `PUT /category/:id`, `DELETE /category/:id` | Admin |
| `POST /tag`, `PUT /tag/:id`, `DELETE /tag/:id` | Admin |
| `/category` | Everyone |
| Dashboard tabs "Danh mục" and "Thẻ" | Admin |

## Behaviour

- Both have a name (up to 100 characters), a slug (up to 150) and an optional description. Name and slug are each unique.
- Lists are not paged and show the newest first.
- `/category` shows only categories with at least one published post, with their number and a colour. The colour follows the position in the list and is not stored.
- One that is used by a post, in any status, cannot be deleted.

## Acceptance criteria

Public page:

- **TAX-01** `/category` lists each category that has published posts, with the right number of posts.
- **TAX-02** Clicking a category opens `/blog` with that category chosen.

Management, the same for categories and tags:

- **TAX-03** An admin can create, change and delete one, and the table shows the result without a reload.
- **TAX-04** A blogger who calls `POST`, `PUT` or `DELETE` gets 403, and a guest gets 401.
- **TAX-05** A name or slug that is already used gives 409 with "Tên hoặc slug đã tồn tại".
- **TAX-06** Deleting one that a post uses gives 409 with a message that says so, and the row stays.
- **TAX-07** Deleting asks for confirmation first, and cancelling changes nothing.
- **TAX-08** An empty name or slug shows a message at that field, and no request is sent.
- **TAX-09** An id that does not exist gives 404.
- **TAX-10** Opening one for editing shows its current values, and opening the form for a new one shows empty fields. _(gap)_
- **TAX-11** The dialog says what it does: adding or changing, a category or a tag. _(gap)_
- **TAX-12** A name or slug that is too long gives 400 with the limit in the message.
- **TAX-13** When the list cannot be loaded, the table says so. _(gap)_

## Known gaps

- TAX-10: the tag form keeps the values of the tag that was edited before.
- TAX-11: every dialog is titled "Thêm danh mục" and has a placeholder text about shadcn/ui.
- TAX-13: the tag table does, the category table shows an empty list.
- The form limits the slug to 30 characters, the API to 150. The messages for that field speak of "Mô tả".
- Each category card says "Updated today", whatever the date.

## Out of scope

- Nested categories.
