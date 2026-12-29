---
prefix: IMG
status: draft
paths:
  - BACKEND/src/modules/image
  - BACKEND/src/utils/to-webp.ts
---

# Images

## Purpose

Users upload pictures, today only as the cover of a post.

## Access

| Route or screen | Who |
|---|---|
| `POST /images/upload`, `GET /images/:id` | Signed in |
| `DELETE /images/:id` | The owner or an admin |
| `/images/<file name>` on the API host | Everyone |

## Behaviour

- PNG, JPEG and WebP files of up to 5 MB and 25 megapixels are accepted, judged by their content and not by their name. A cover sent with a post follows the same rules.
- Every picture is stored as WebP under a random name, turned upright, at most 1920 pixels wide or high, and without data such as the place where it was taken. The original is not kept.
- A user can upload 30 posts and images together in 15 minutes. More gives 429.
- Responses hold the details of an image, never its bytes or its owner.
- Images from before owners were recorded can only be deleted by an admin.

## Acceptance criteria

- **IMG-01** Uploading a PNG, JPEG or WebP gives 201 with its `url`, and that address on the API host shows the picture.
- **IMG-02** A file with other content, or with more than 25 megapixels, gives 415 with a message that names what is allowed.
- **IMG-03** A file of more than 5 MB gives 413 with "Ảnh tối đa 5MB".
- **IMG-04** The owner can delete the image, and so can an admin. Its address then gives 404.
- **IMG-05** Another user who tries gets 403, and the image stays.
- **IMG-06** An id that does not exist gives 404 with "Ảnh không tồn tại".
- **IMG-07** An upload without a file gives 400 with "Không có file upload".
- **IMG-08** When saving a post fails, its cover is not kept. _(gap)_
- **IMG-09** A photo that was taken sideways shows upright, and the stored picture holds no data about where it was taken.

## Known gaps

- IMG-08: the file and its row stay without a post.
- Deleting an image that a post uses leaves the post with a broken cover.
- No screen lists or deletes images.

## Out of scope

- Pictures inside the text of a post.
