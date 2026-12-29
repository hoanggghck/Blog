---
prefix: POST
status: draft
paths:
  - BACKEND/src/modules/blog
  - BACKEND/src/utils/sanitize-post.ts
  - BACKEND/src/database/sanitize-posts.ts
  - FRONTEND/src/app/(onlyHeader)/blog
  - FRONTEND/src/features/blog-create
  - FRONTEND/src/components/blog/TagPicker.tsx
  - FRONTEND/src/components/blog/ThumbnailInput.tsx
  - FRONTEND/src/components/commons/TextEditor.tsx
  - FRONTEND/src/lib/sanitize-post.ts
  - FRONTEND/src/hooks/blog
---

# Writing posts

## Purpose

A signed-in user writes a post, saves it as a draft or publishes it, and is the only one besides an admin who can change or delete it.

## Access

| Route or screen | Who |
|---|---|
| `POST /blog` | Signed in |
| `PUT /blog/:id`, `DELETE /blog/:id` | The author or an admin |
| `GET /blog/full` | Signed in: own posts. Admin: all posts |
| `/blog/create` | The page opens for everyone, saving needs a login |

## Behaviour

- A post needs a title, a slug, content, one category and one tag. The cover is optional and follows the rules of [images](images.spec.md).
- Status is `draft`, `published` or `archived`. The API saves a draft when none is given. The form starts at "Công khai", because no screen can publish a draft later.
- Slugs are unique across all posts, drafts included.
- The API removes every tag and attribute the editor cannot produce, each time a post is saved. `BACKEND/src/utils/sanitize-post.ts` and `FRONTEND/src/lib/sanitize-post.ts` hold the same list.
- `PUT` changes only the fields that are sent.
- `GET /blog/full` returns 12 posts on a page in every status, newest first.
- Deleting a post deletes its comments and likes.
- A user can save 30 posts and images together in 15 minutes. More gives 429.

## Acceptance criteria

API:

- **POST-01** A valid post gives 201 and its id, and belongs to the signed-in user whatever the request says.
- **POST-02** A slug that is already used gives 409 with "Slug đã tồn tại", for a new post and for a change.
- **POST-03** A category or tag that does not exist gives 404.
- **POST-04** The author can change and delete the post, and so can an admin.
- **POST-05** Another user who tries gets 403, and the post stays as it was.
- **POST-06** `GET /blog/full` returns only the caller's posts, drafts included, and all posts for an admin.
- **POST-07** Saved content has no script, event handler or `javascript:` link, and keeps the formatting of the toolbar.
- **POST-08** A post saved as `draft` does not appear in `GET /blog`.
- **POST-09** A title or slug of more than 255 characters gives 400, and so does emptying a required field of an existing post.

Form:

- **POST-10** Typing a title fills in the slug without accents or spaces, and the slug can still be changed.
- **POST-11** Saving a complete form shows "Tạo thành công", and the post appears in the list of posts. _(gap)_
- **POST-12** An empty title, slug, content, category or tag shows a Vietnamese message at that field, and no request is sent. _(gap)_
- **POST-13** The chosen cover is previewed, can be removed, and shows on the published post.
- **POST-14** The author can open an existing post, change it and publish a draft. _(gap)_

## Known gaps

- POST-11: the message shows. Someone who opened `/blog` in the last five minutes sees the new post there only after a reload.
- POST-12: the form has no validation. The request is sent, and the message of the API appears as a toast.
- POST-14: there is no such screen, only the API.
- The form accepts several tags but saves the first one.
- The link and image buttons of the editor do nothing.
- After saving, the form keeps its content, so a second click tries to save the post again.
- The placeholder of the title is English.

## Out of scope

- Several tags per post, scheduled publishing and version history.
