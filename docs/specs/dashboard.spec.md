---
prefix: DASH
status: draft
paths:
  - FRONTEND/src/app/(onlyHeader)/dashboard
  - FRONTEND/src/features/dashboard
  - FRONTEND/src/provider/dashboard-provider.tsx
---

# Dashboard

## Purpose

One place where admins manage the site. It holds the tabs. What a tab does is in the spec of its feature.

## Access

| Route or screen | Who |
|---|---|
| `/dashboard` | Admin. Without a session cookie it redirects to `/login` |

## Behaviour

- Tabs: "Người dùng" ([users](users.spec.md)), "Bài viết" ([post-writing](post-writing.spec.md)), "Danh mục" and "Thẻ" ([taxonomy](taxonomy.spec.md)), "Thống kê". It opens on "Người dùng".
- The chosen tab is not in the address, so a reload goes back to the first one.
- The header links to the dashboard for admins only.

## Acceptance criteria

- **DASH-01** A guest who opens `/dashboard` lands on `/login`.
- **DASH-02** An admin sees the five tabs, and each opens its content.
- **DASH-03** A blogger who opens `/dashboard` by its address is sent to the home page.
- **DASH-04** The post tab lists all posts with title, author, category, tag and date, 12 on a page.
- **DASH-05** The post tab shows the status of each post. _(gap)_
- **DASH-06** The post tab shows the first words of a post without HTML tags.
- **DASH-07** "Thống kê" shows the real numbers of the site. _(gap)_

## Known gaps

- DASH-05: drafts and published posts look the same.
- DASH-07: all numbers and names are made up in the code, and nothing on the screen says so.
- A blogger has no screen for their own posts, although `GET /blog/full` returns them.
