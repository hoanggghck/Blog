---
prefix: HOME
status: draft
paths:
  - FRONTEND/src/app/(full)/page.tsx
  - FRONTEND/src/features/home
---

# Home page

## Purpose

A visitor sees what is worth reading and can start a search.

## Access

| Route or screen | Who |
|---|---|
| `/` | Everyone |

## Behaviour

- The page has a search box and three sections: "Bài viết phổ biến", "Đang hot" and "Phù hợp với bạn".
- It is rendered on each request, so a new post shows at once. The build does not need the API.
- Each section loads on its own and shows a skeleton until its posts arrive.

## Acceptance criteria

- **HOME-01** A post published a moment ago shows on the next visit.
- **HOME-02** Searching with a keyword and a category opens `/blog` with both filters applied.
- **HOME-03** A keyword with `&`, `#` or `%` reaches `/blog` unchanged. _(gap)_
- **HOME-04** Without any post, each section shows "Chưa có bài viết".
- **HOME-05** "Bài viết phổ biến" shows the posts with the most likes. _(gap)_
- **HOME-06** "Đang hot" shows the most liked posts of the chosen week, month or year, and the tabs switch between them. _(gap)_
- **HOME-07** "Phù hợp với bạn" shows posts chosen for the reader. _(gap)_

## Known gaps

- HOME-03: the keyword is cut at `&` or `#`.
- HOME-05, HOME-06, HOME-07: all three sections show the same 12 newest posts, and the tabs change nothing. The API has the rankings for the first two, see [reactions](reactions.spec.md), but the page does not ask for them.

## Out of scope

- How a post is chosen for a reader. This has to be decided before HOME-07 can be built.
