---
paths:
  - "docs/specs/**"
---

# Specs

- A spec says what the app should do, seen from outside. Files, hooks and libraries appear only in `paths` and where two files must stay equal.
- Give a new AC the next free number. Never reuse or renumber one, because old pull requests cite them.
- Mark an AC the code does not meet with `_(gap)_`, and say under "Known gaps" what happens instead. Remove both in the pull request that fixes it.
- Behaviour you are not sure of is a question for Gate 1, not an AC.
- A gap that is a security hole does not belong here, because the repository is public (H7).
- After an edit, run `node .github/scripts/check-specs.mjs`.
