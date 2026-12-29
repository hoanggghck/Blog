---
prefix: ABC
status: draft
paths:
  - BACKEND/src/modules/example
  - FRONTEND/src/features/example
---

# Example feature

## Purpose

Who needs this and what they can do with it, in one to three sentences.

## Access

| Route or screen | Who |
|---|---|
| `GET /example` | Everyone |
| `POST /example` | Signed in |
| `/example` | Everyone |

## Behaviour

- Rules that an AC alone does not explain: limits, defaults, order, wording, what happens to related data.
- Decisions a later reader would question, with the reason.

## Acceptance criteria

- **ABC-01** Starting state, action, one result.
- **ABC-02** A result the code does not deliver yet. _(gap)_

## Known gaps

- ABC-02: what happens instead today.

## Out of scope

- What a reader might expect here but belongs to another spec, or is not wanted.
