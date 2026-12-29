---
prefix: READ
status: draft
paths:
  - BACKEND/src/modules/blog
  - BACKEND/src/utils/excerpt.ts
  - FRONTEND/src/app/(full)/blog
  - FRONTEND/src/features/blog
  - FRONTEND/src/features/blog-detail/BlogDetailContentFeature.tsx
  - FRONTEND/src/components/blog
  - FRONTEND/src/components/filter
  - FRONTEND/src/services/blog.ts
---

# Reading posts

## Purpose

Anyone can find a published post by title or category and read it.

## Access

| Route or screen | Who |
|---|---|
| `GET /blog`, `GET /blog/:id` | Everyone, published posts only |
| `/blog`, `/blog/<slug>-<id>` | Everyone |

## Behaviour

- Lists show the newest post first, 12 on a page, and at most 50 when the caller asks for more. They hold the first words of a post as plain text, not the post itself. The filters are `keyword` (part of the title, ignoring case) and `category_id`.
- `/blog` takes its first filters from the URL. Filters changed on the page are not written back to it.
- The article address ends with the id, and only the id is used to find the post. The slug is there for people.
- A draft or archived post does not exist for this feature, not even for its author.
- Post HTML is cleaned again on the server before it is shown, which covers posts saved before the API cleaned them.

## Acceptance criteria

List:

- **READ-01** `GET /blog` returns published posts only, newest first, with `page`, `total` and `limit`.
- **READ-02** `keyword` returns the posts whose title contains it, whatever the case.
- **READ-03** `category_id` returns the posts of that category, and `0` returns all.
- **READ-04** Typing in the search box filters the list half a second after the last key and goes back to page 1.
- **READ-05** Choosing a category filters the list at once and goes back to page 1.
- **READ-06** `/blog?keyword=a&category_id=2` opens with both filters filled in and applied.
- **READ-07** A filter without a match shows "Không có dữ liệu hiển thị".
- **READ-08** Page 0, a limit above 50 or an id or limit that is not a number gives 400 with a Vietnamese message.
- **READ-09** A card shows the cover, category, title and author, and a post without a cover shows an empty area instead of a broken image.

Article:

- **READ-10** `GET /blog/:id` returns a published post, and 404 with "Không tìm thấy blog" for a missing, draft or archived one.
- **READ-11** The article page shows the title, category, date, author, cover and formatted text.
- **READ-12** Script, event handlers and `javascript:` links in the stored HTML do not reach the page.
- **READ-13** A missing post answers with HTTP status 404. _(gap)_
- **READ-14** The page description for search engines is plain text.
- **READ-15** A post without a cover shows no image area on its page. _(gap)_

## Known gaps

- READ-13: the page says "Không có dữ liệu hiển thị" with status 200. So does an address without a valid id at the end.
- READ-15: a broken image shows.
- The search box says "Tìm kiếm tiêu đề, mô tả...", but only titles are searched.
- The button "Chia sẻ" does nothing.
- When loading the list fails, the whole page is replaced by the error page.

## Out of scope

- Likes ([reactions](reactions.spec.md)) and comments ([comments](comments.spec.md)) on the article page.
