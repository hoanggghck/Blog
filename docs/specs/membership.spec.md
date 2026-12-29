---
prefix: MEM
status: draft
paths:
  - FRONTEND/src/app/(full)/membership
  - FRONTEND/src/features/membership
  - FRONTEND/src/components/membership
---

# Membership

## Purpose

A visitor compares the plans and chooses one. Today the page is a preview without a backend.

## Access

| Route or screen | Who |
|---|---|
| `/membership` | Everyone |

## Behaviour

- Plans: "Cơ bản" (free), "Pro" (60.000đ a month) and "VIP" (200.000đ a month). VIP is highlighted.
- "Cơ bản" counts as the current plan of everyone.
- The login page offers "Tiếp tục không cần đăng nhập", which leads here.

## Acceptance criteria

- **MEM-01** The page shows the three plans with price and features.
- **MEM-02** The current plan is marked "Gói hiện tại" and cannot be chosen.
- **MEM-03** The page reports a plan as active only after a payment was received. _(gap)_
- **MEM-04** The limits of a plan, such as posts per month, apply when a post is saved. _(gap)_

## Known gaps

- MEM-03: choosing a plan shows "Đã đăng ký gói ... thành công!" after a short wait. Nothing is paid or stored.
- MEM-04: no limit exists.

## Out of scope

- The payment provider. This has to be decided before MEM-03 can be built.
