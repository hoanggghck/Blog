# Backend

## Where code goes

```
src/modules/<name>/
  <name>.controller.ts   HTTP only: parse input, call the service, wrap the result
  <name>.service.ts      Business rules and queries
  <name>.module.ts       Registered in app.module.ts
  dto/                   create-<name>.dto.ts, and update-<name>.dto.ts as PartialType of it
  entities/              <name>.entity.ts, loaded by path, so the folder and suffix matter
  enums/
src/common/              Guards, decorators, interceptors, exceptions shared by modules
src/utils/               Pure helpers
src/config/              Settings from the environment
src/database/            Migrations, seeds and the scripts that run them
test/                    e2e tests of the real app
```

`modules/category/` is the smallest complete module. Copy its layout.

## Controllers

- Extend `BaseResponse` and return `this.success({ message, result })`, with the message in Vietnamese.
- Every route requires a login unless it has `@Public()`. Use that only for data an anonymous visitor may see.
- Put `@Throttle(name, limit, minutes)` on a route that checks a secret, writes something for many people to see, or stores files. It counts for each user, or for each address on a public route.
- Put `@ApiResult(Model)` above the route decorator, with the response as a class in `dto/<name>.dto.ts`. The build fails when the route returns something else.
- The current user is `req.userId`. Never take the acting user from the body, the query or a param.
- Declare fixed routes (`count-category`, `full`) before `:id`, or `:id` catches them.
- Take an id as `@Param('id', ParseIdPipe) id: number`, and the query of a list as a DTO that extends `PageQueryDto`.

## Input

- The global pipe rejects unknown fields with 400. A field the frontend sends must be in the DTO.
- Query and form values arrive as strings. Put `@Type(() => Number)` on a number.
- An email gets `@IsEmailAddress()`, which also turns it into lower case.
- Give every DTO field a `class-validator` rule with a Vietnamese message, because people see it. Text gets the maximum length of its column, an id gets `@IsId()`.
- Only the first broken rule of a field is reported, and rules run from the bottom up. Put `@IsNotEmpty()` right above the field.

## Errors

- `ErrorFilter` turns every exception into `{ code, message, requestId }`. The code is the name of the status. Give an exception its own code only when the client must act on it, as `TokenExpiredException` does.
- A 5xx is logged with its `requestId`, and the caller does not learn the reason.
- Throw Nest exceptions with a Vietnamese message: `NotFoundException` for a missing row, `ConflictException` for a duplicate, `ForbiddenException` for someone else's data.
- `rejectDuplicate()` and `rejectInUse()` in `src/common/exceptions/db-conflict.ts` turn a violated database constraint into a 409.
- Do not wrap a service method in a `try/catch` that rethrows `InternalServerErrorException`. It turns the 404 thrown inside it into a 500.
- Use the Nest `Logger`, not `console.log`.

## Responses

- `TransformInterceptor` builds `{ code, message, result }`. With `result: null` it returns the whole wrapper as `result`, so throw a 404 or return an empty list instead of null.
- Never return an entity that carries secrets or file bytes. Map it to the fields the client needs, as `toSummary` in `blog.service.ts` does.

## Modules

- A module uses another module's data through its exported service. Outside `entities/`, `npm run lint:modules` rejects the import of another module's entity, except as `import type`.
- Inject Redis with `@Inject('REDIS_CLIENT')` and send commands through `askRedis`. It returns null while Redis is down.

## Tests

- `npm run test:e2e` starts the app against Postgres and Redis. Each worker creates its own database, `blog_test_<n>`, and drops it on the next run.
- A new or changed route gets a case in `test/*.e2e-spec.ts`: who may call it in `access`, wrong input in `input`. `test/setup/app.ts` has the helpers.
- Redis is the one from your `.env`. The app under test puts `blog_test_<n>:` before each key and starts with none, so it never touches yours.
- `@Throttle()` works in tests as well. A file that needs more requests than that uses another user or another `X-Forwarded-For`.

## Style

- 4 spaces, single quotes, trailing commas (`.prettierrc`).
- Import with `src/...` across folders and `./` inside a module.
- Read settings from `Env` with `@Inject(envConfig.KEY) private readonly env: Env`, not from `process.env`. Add a new one with a rule to `src/config/env.ts`, and to `.env.example`.
