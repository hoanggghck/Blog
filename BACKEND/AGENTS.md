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
```

`modules/category/` is the smallest complete module. Copy its layout.

## Controllers

- Extend `BaseResponse` and return `this.success({ message, result })`, with the message in Vietnamese.
- Every route requires a login unless it has `@Public()`. Use that only for data an anonymous visitor may see.
- Put `@ApiResult(Model)` above the route decorator, with the response as a class in `dto/<name>.dto.ts`. The build fails when the route returns something else.
- The current user is `req.userId`. Never take the acting user from the body, the query or a param.
- Declare fixed routes (`count-category`, `full`) before `:id`, or `:id` catches them.
- Parse numeric params with `ParseIntPipe`.

## Input

- The global pipe rejects unknown fields with 400. A field the frontend sends must be in the DTO.
- The pipe does not transform, so query and form values arrive as strings.
- Give every DTO field a `class-validator` rule, with a maximum length for text and a maximum for `limit`.

## Errors

- Throw Nest exceptions with a Vietnamese message: `NotFoundException` for a missing row, `ConflictException` for a duplicate, `ForbiddenException` for someone else's data.
- `rejectDuplicate()` and `rejectInUse()` in `src/common/exceptions/db-conflict.ts` turn a violated database constraint into a 409.
- Do not wrap a service method in a `try/catch` that rethrows `InternalServerErrorException`. It turns the 404 thrown inside it into a 500. Older services do this; drop the wrapper when you change such a method.
- Use the Nest `Logger`, not `console.log`.

## Responses

- `TransformInterceptor` builds `{ code, message, result }`. With `result: null` it returns the whole wrapper as `result`, so throw a 404 or return an empty list instead of null.
- Never return an entity that carries secrets or file bytes. Map it to the fields the client needs, as `mapBlogEntityToDto` does.

## Modules

- A module uses another module's data through its exported service, not by injecting its repository. Older services inject foreign repositories; do not add more.
- Inject Redis with `@Inject('REDIS_CLIENT')`.

## Style

- 4 spaces, single quotes, trailing commas (`.prettierrc`).
- Import with `src/...` across folders and `./` inside a module.
- Read settings from `Env` with `@Inject(envConfig.KEY) private readonly env: Env`, not from `process.env`. Add a new one with a rule to `src/config/env.ts`, and to `.env.example`.
