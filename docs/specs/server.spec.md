---
prefix: SRV
status: draft
paths:
  - BACKEND/src/modules/health
  - BACKEND/src/common/shutdown
---

# Running the server

## Purpose

Programs that watch the server, such as Docker, find out whether it works. An update of the server loses no request that is running.

## Access

| Route or screen | Who |
|---|---|
| `/health/live` and `/health/ready` on the API host, read with GET | Everyone |

## Behaviour

- `live` fails only when a restart of the server would help. `ready` fails while other requests would fail as well.
- `ready` asks Postgres and waits at most 3 seconds. Redis is not part of it, because the server works without Redis.
- Both are missing in the API document on purpose, because the site does not call them.

## Acceptance criteria

- **SRV-01** `live` gives 200 with "Máy chủ đang chạy", also while Postgres does not answer.
- **SRV-02** `ready` gives 200 with "Máy chủ sẵn sàng" when Postgres answers.
- **SRV-03** `ready` gives 503 with "Cơ sở dữ liệu không trả lời" when Postgres fails or stays silent for 3 seconds. The reason is in the log and not in the answer.
- **SRV-04** A server that is told to stop takes no new connection, and first answers the requests that are running.

## Known gaps

None.

## Out of scope

- Backups and the setup of a server. The README describes them.
