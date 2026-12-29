# Backend conventions

The rules bind new and changed code. Cite them by id in reviews. `modules/category/` is the smallest complete module: copy its layout.

## Structure

```
src/modules/<name>/
  <name>.controller.ts   HTTP only: parse input, call the service, wrap the result
  <name>.service.ts      Business rules and queries
  <name>.module.ts       Registered in app.module.ts
  dto/                   create-<name>.dto.ts, update-<name>.dto.ts, and <name>.dto.ts for responses
  entities/              <name>.entity.ts, loaded by path, so the folder and suffix matter
  enums/                 <name>-<what>.enum.ts
src/common/              Guards, decorators, interceptors, exceptions, DTOs shared by modules
src/utils/               Pure functions, with no injected dependency
src/config/              Settings from the environment
src/database/            Migrations, seeds and the scripts that run them outside Nest
test/                    e2e tests of the real app
```

- **B1.** Each layer calls only the one below it: controller, service, repository. A controller holds no condition about business rules. A service knows nothing about `req`, headers or status codes.
- **B2.** A module uses another module's data through its exported service. Export the service, not `TypeOrmModule`. Outside `entities/`, `npm run lint:modules` rejects the import of another module's entity, except as `import type`.
- **B3.** Remove code that nothing calls: a route, method, DTO, constant or import. Do not keep it for later.

## Controllers

- **B4.** Extend `BaseResponse` and return `this.success({ message, result })`, with the message in Vietnamese.
- **B5.** Order the decorators: access (`@Public()` or `@Roles()`), `@Throttle()`, Swagger input (`@ApiConsumes`, `@ApiParam`, `@ApiBody`), `@ApiResult()`, route, interceptors. `@ApiResult(Model)` must be above the route decorator, and the build fails when the route returns something else.
- **B6.** Every route needs a login unless it has `@Public()`. Use that only for data an anonymous visitor may see.
- **B7.** The current user is `req.userId`. Never take the acting user from the body, the query or a param.
- **B8.** Name the methods `create`, `findAll`, `findOne`, `update` and `remove`. The generated client takes its names from them.
- **B9.** `GET` changes nothing. Use `POST`, `PUT`, `PATCH` or `DELETE` for anything that writes.
- **B10.** Declare fixed routes (`count-category`, `full`) before `:id`, or `:id` catches them. Paths are kebab-case.
- **B11.** Take an id as `@Param('id', ParseIdPipe) id: number`. Unlike `ParseIntPipe`, it also rejects numbers that the column cannot hold.
- **B35.** Put `@Throttle(name, limit, minutes)` on a route that checks a secret, writes something for many people to see, or stores files. It counts for each user, or for each address on a public route.

## Input

- **B12.** Every DTO field has a `class-validator` rule with a Vietnamese message, because people see it. The global pipe rejects unknown fields with 400, so a field the frontend sends must be in the DTO.
- **B13.** Text gets the maximum length of its column, an id gets `@IsId()`, an email gets `@IsEmailAddress()`, which also turns it into lower case. The query of a list is a DTO that extends `PageQueryDto`.
- **B14.** Query and multipart values arrive as strings. Put `@Type(() => Number)` on a number.
- **B15.** Fields and query parameters are camelCase.
- **B16.** An update DTO is `PartialType` of the create DTO, imported from `@nestjs/swagger`, with `{ skipNullProperties: false }`. Without the option a `null` passes every check and fails in the database.
- **B36.** Only the first broken rule of a field is reported, and rules run from the bottom up. Put `@IsNotEmpty()` right above the field.

## Services

- **B17.** Declare the return type of a public method, and map to a response DTO as `toSummary` in `blog.service.ts` does. Return an entity only when the DTO lists every one of its columns. Never return secrets.
- **B18.** Check the owner in the service, against the stored row, as `findEditable` does.
- **B19.** Always page a list, except short lookup lists such as categories. Load only the columns the response uses.
- **B20.** Run writes that belong together in one transaction. A file or a Redis write cannot join it, so do that last.
- **B21.** Keep numbers and roles out of the code: use `ROLES`, `BlogStatus` or a named constant, not `role: { id: 2 }`.

## Errors

- **B22.** Throw Nest exceptions with a Vietnamese message: `NotFoundException` for a missing row, `ConflictException` for a duplicate, `ForbiddenException` for someone else's data, `BadRequestException` for bad input. A bare `Error` becomes a 500.
- **B23.** Do not wrap a service method in a `try/catch` that rethrows another exception. It turns the 404 thrown inside it into a 500. Catch only an error you can name.
- **B24.** `rejectDuplicate()`, `rejectMissing()` and `rejectInUse()` in `src/common/exceptions/db-conflict.ts` turn a violated database constraint into a 409 or a 404. Do not only look first and save after: two requests can pass the look.
- **B25.** Never return `null` as `result`. `TransformInterceptor` would send the whole wrapper instead. Throw a 404 or return an empty list.
- **B37.** `ErrorFilter` turns every exception into `{ code, message, requestId }`. The code is the name of the status. Give an exception its own code only when the client must act on it, as `TokenExpiredException` does. A 5xx is logged with its `requestId`, and the caller does not learn the reason.

## Runtime

- **B26.** Read settings from `Env` with `@Inject(envConfig.KEY) private readonly env: Env`, never from `process.env`. Add a new one with a rule to `src/config/env.ts`, and to `.env.example`.
- **B27.** Log with the Nest `Logger`, never `console`. Never log a token, password or hash.
- **B28.** Inject Redis with `@Inject('REDIS_CLIENT')` and send commands through `askRedis`, which returns null while Redis is down. Whatever lives only in Redis must be safe to lose.

## Tests

- **B29.** A new or changed route gets a case in `test/*.e2e-spec.ts`: who may call it in `access`, wrong input in `input`. So does every bug that a request can show. `test/setup/app.ts` has the helpers.
- **B30.** `npm test` runs unit tests, and there are none. Its settings do not resolve `src/...` imports, so test through a request instead.

What to know about `npm run test:e2e`:

- Each worker creates its own database, `blog_test_<n>`, and drops it on the next run.
- Redis is the one from your `.env`. The app under test puts `blog_test_<n>:` before each key and starts with none, so it never touches yours.
- `@Throttle()` works in tests as well. A file that needs more requests than that uses another user or another `X-Forwarded-For`.

## Style

- **B31.** 4 spaces, single quotes, semicolons, trailing commas (`.prettierrc`).
- **B32.** Import with `src/...` across folders and `./` inside a module. Packages come first, then a blank line, then our own files.
- **B33.** Files are kebab-case with their role as suffix. Classes are PascalCase, constants are UPPER_SNAKE_CASE, booleans start with `is`, `has` or `can`.
- **B34.** Do not add `any`. The compiler accepts it here, and it hides a wrong API document.
