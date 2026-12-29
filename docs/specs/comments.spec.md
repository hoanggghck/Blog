---
prefix: CMT
status: draft
paths:
  - BACKEND/src/modules/comment
  - FRONTEND/src/features/blog-detail/BlogDetailCommentFeature.tsx
  - FRONTEND/src/hooks/comment
---

# Comments

## Purpose

Readers discuss a post below the article.

## Access

| Route or screen | Who |
|---|---|
| `GET /comment/blog/:blogId` | Everyone |
| `POST /comment` | Signed in |
| `PATCH /comment/:id` | The author |
| `DELETE /comment/:id` | The author or an admin |

## Behaviour

- Comments are plain text of up to 2000 characters, newest first, 12 on a page. The site adds the next ones below with "Xem thêm bình luận".
- Only a published post has comments. For a draft or archived one, reading and writing them gives 404.
- A user can write or change 10 comments in a minute. More gives 429.
- A comment belongs to the signed-in user. It goes away with its post or its author.
- Times read "Vừa xong", "5 phút trước" or "3 tiếng trước" for the first 12 hours, and show the date after that.

## Acceptance criteria

- **CMT-01** Everyone sees the comments of the post, newest first, with name and time, and their number in the heading.
- **CMT-02** A signed-in user writes a comment, and it appears in the list without a reload while the field is cleared.
- **CMT-03** A guest cannot type, and pressing "Bình luận" opens the login prompt.
- **CMT-04** An empty comment, or one of spaces only, gives 400 and is not saved.
- **CMT-05** A comment on a post that does not exist gives 404 with "Không tìm thấy blog".
- **CMT-06** HTML in a comment shows as text.
- **CMT-07** When sending fails, a message appears and the text stays in the field.
- **CMT-08** Moving from one post to another never shows the comments of the first one.
- **CMT-09** A comment of more than 2000 characters gives 400, and the field on the site takes no more than that.
- **CMT-10** The author can change a comment, and the author or an admin can delete it.
- **CMT-11** Another user who tries gets 403, and the comment stays as it was. An admin gets 403 for changing one.
- **CMT-12** "Xem thêm bình luận" adds the next page, and disappears after the last one.

## Known gaps

- The site has no buttons to change or delete a comment. Only the API can.
- "Thích" and "Trả lời" below a comment do nothing.
- The placeholder "Share your thoughts..." is English.
- Loading and failing look the same as having no comments.

## Out of scope

- Replies to a comment.
