---
prefix: LIKE
status: draft
paths:
  - BACKEND/src/modules/reaction
  - FRONTEND/src/features/blog-detail/BlogDetailContentFeature.tsx
  - FRONTEND/src/hooks/reaction
---

# Likes and rankings

## Purpose

A reader shows that they like a post. The counts are meant to decide which posts the home page puts forward.

## Access

| Route or screen | Who |
|---|---|
| `GET /blogs/:blogId/reactions/count` | Everyone |
| `GET /blogs/popular`, `GET /blogs/hot/:period` | Everyone |
| `POST /blogs/:blogId/reactions`, `DELETE /blogs/:blogId/reactions` | Signed in |
| `GET /blogs/:blogId/reactions/has-reaction` | Signed in |

## Behaviour

- A user likes a post once. Liking again changes nothing.
- Only a published post can be liked. A like goes away with its post or its user.
- `popular` ranks posts by all their likes. `hot` counts only the likes of the last `day`, `week`, `month` or `year`.
- A ranking holds at most 10 posts, all published, and can be 5 minutes behind the likes.
- The counts are public. Who liked a post is not.

## Acceptance criteria

- **LIKE-01** A signed-in user presses the heart: it turns red and the number goes up by one.
- **LIKE-02** Pressing it again takes the like back, and the number goes down by one.
- **LIKE-03** Liking the same post twice through the API counts once.
- **LIKE-04** A guest sees the number, and pressing the heart opens the login prompt.
- **LIKE-05** After a reload, the heart still shows whether the user likes the post.
- **LIKE-06** `GET /blogs/:blogId/reactions/count` of a post without likes returns 0.
- **LIKE-07** A like that was taken back no longer counts in the rankings.
- **LIKE-08** Liking a post that does not exist or is not published gives 404.
- **LIKE-09** After logging out, the heart no longer shows the like of the former user.
- **LIKE-10** Likes and rankings survive when Redis is emptied.
- **LIKE-11** `popular` and `hot` return the posts with the most likes first, and `hot` leaves out likes from before the period.
- **LIKE-12** Another value for `period` gives 400 with "Khoảng thời gian không hợp lệ".

## Known gaps

- No screen uses the rankings.

## Out of scope

- Other reactions than a like, and likes on comments.
