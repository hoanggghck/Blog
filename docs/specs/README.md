# Feature specs

One file per feature: what it should do, who may do it, and the acceptance criteria (AC) a pull request ticks. How specs and AC are used is in [WORKFLOW.md](../WORKFLOW.md). Start a new one from [_TEMPLATE.md](_TEMPLATE.md).

| Spec | Prefix | Covers |
|---|---|---|
| [auth](auth.spec.md) | AUTH | Register, login, sessions, roles, the login prompt |
| [post-reading](post-reading.spec.md) | READ | Public post list with filters, and the article page |
| [post-writing](post-writing.spec.md) | POST | Creating, changing and deleting posts, and their HTML |
| [home](home.spec.md) | HOME | Home page: search box and three post sections |
| [taxonomy](taxonomy.spec.md) | TAX | Categories and tags, public page and management |
| [comments](comments.spec.md) | CMT | Reading and writing comments |
| [reactions](reactions.spec.md) | LIKE | Likes and rankings |
| [images](images.spec.md) | IMG | Uploading and deleting images |
| [users](users.spec.md) | USER | Managing accounts |
| [dashboard](dashboard.spec.md) | DASH | The admin area, its tabs, and statistics |
| [membership](membership.spec.md) | MEM | Plans page |
| [navigation](navigation.spec.md) | NAV | Header, footer, layouts, error page |
| [server](server.spec.md) | SRV | Health checks and a clean stop |

## Header fields

- `prefix`: starts every AC id of the file.
- `status`: `draft` until the user has read the spec and says it is right, then `approved`. An agent does not set `approved` on its own.
- `paths`: the code the spec covers. A pull request that changes a file there must name the spec.

## Gaps

`_(gap)_` after an AC means that the code does not do this yet. The section "Known gaps" says what happens instead. When a pull request closes a gap, it removes both.

An unfixed security hole is never listed here, because the repository is public. Tell the owner in the chat instead.
