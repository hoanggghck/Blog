---
prefix: NAV
status: draft
paths:
  - FRONTEND/src/layouts
  - FRONTEND/src/lib/season.ts
  - FRONTEND/src/app/layout.tsx
  - FRONTEND/src/app/error.tsx
  - FRONTEND/src/app/(full)/layout.tsx
  - FRONTEND/src/app/(onlyHeader)/layout.tsx
---

# Navigation and page frame

## Purpose

Every page has the same frame: a header to move around and reach the account, a footer, and an error page.

## Access

| Route or screen | Who |
|---|---|
| Header on all pages except `/login` and `/register` | Everyone |
| Footer on the public pages | Everyone |

## Behaviour

- The header links to the home page and the categories. Its colours and animation follow the month: 1 to 3 spring, 4 to 6 summer, 7 to 9 autumn, 10 to 12 winter.
- "Viết bài" opens the login prompt for a guest.
- Below 768 px the links move into a menu that opens from the side.

## Acceptance criteria

- **NAV-01** A guest sees "Đăng nhập" and "Đăng ký" in the account menu.
- **NAV-02** A signed-in user sees their name and "Đăng xuất", and an admin also sees "Bảng điều khiển".
- **NAV-03** "Viết bài" opens the login prompt for a guest and `/blog/create` for a signed-in user.
- **NAV-04** On a phone, a guest can reach login and register, and only a signed-in user sees "Đăng xuất". _(gap)_
- **NAV-05** The animation stops when the system asks for reduced motion. _(gap)_
- **NAV-06** The page language is declared as Vietnamese. _(gap)_
- **NAV-07** When a page fails, the visitor sees a Vietnamese message without technical details and can try again. _(gap)_

## Known gaps

- NAV-04: the menu shows "Đăng xuất" to everyone and has no login link. "Viết bài" there skips the login prompt.
- NAV-05: it always runs.
- NAV-06: it is declared as English.
- The account menu cannot be opened with the keyboard.
- NAV-07: the page also prints the text of the error.
- The search button in the phone menu and the newsletter form in the footer do nothing.
- The footer says 2025.
