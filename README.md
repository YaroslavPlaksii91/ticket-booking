# Ticket Booking

Event ticketing platform with seat selection: organizers publish events with sessions in different cities, buyers pick seats on a hall map and pay online.

> Work in progress. The plan covers a production-like backend: Express → NestJS, PostgreSQL, Redis, queues, payments, AWS.

## Tech stack

- **Runtime:** Node.js 24, TypeScript
- **API:** Express 5, Zod
- **Database:** PostgreSQL 18, Prisma 7
- **Logging:** pino
- **Infrastructure:** Docker Compose, Mailpit (local email)
- **Tooling:** pnpm workspaces, ESLint, Prettier

## Getting started

Requirements: Node.js 24+, pnpm, Docker.

```bash
pnpm install
cp .env.example .env
pnpm infra:up
pnpm db:migrate
pnpm db:seed
pnpm dev:express
```

API runs on `http://localhost:4000`. Emails sent locally are shown in Mailpit at `http://localhost:8025`.

## Database

Run `db:migrate` after cloning, after pulling changes with new migrations, and after editing `schema.prisma`. It applies pending migrations, creates a new one if the schema changed, and regenerates the Prisma Client.

| Script                   | Description                                                                 |
| ------------------------ | --------------------------------------------------------------------------- |
| `pnpm db:migrate`        | Apply pending migrations, create a new one if needed, generate client       |
| `pnpm db:migrate:create` | Create a migration without applying it, to add custom SQL (`CHECK`)         |
| `pnpm db:seed`           | Reset data and fill the database with demo users, venue, event and sessions |
| `pnpm db:studio`         | Open Prisma Studio                                                          |
| `pnpm db:psql`           | Open psql in the database                                                   |

Seed users (`pnpm db:seed`): `admin@booking.local`, `organizer@booking.local`, `buyer@booking.local`, `organizer2@booking.local`, all with the password `password123`.

## API

| Method | Path                        | Description                                             |
| ------ | --------------------------- | ------------------------------------------------------- |
| GET    | `/health`                   | Health check                                            |
| GET    | `/health/ready`             | Readiness check (database)                              |
| GET    | `/events`                   | List events (`page`, `limit`, `status`, `search`)       |
| GET    | `/events/:id`               | Get event                                               |
| GET    | `/events/:id/sales`         | Sales report per session (seats by status, revenue)     |
| POST   | `/events`                   | Create event                                            |
| PATCH  | `/events/:id`               | Update event                                            |
| DELETE | `/events/:id`               | Delete event                                            |
| POST   | `/events/:id/hide`          | Hide event (admin)                                      |
| POST   | `/events/:id/unhide`        | Unhide event, back to draft (admin)                     |
| POST   | `/auth/register`            | Register a user                                         |
| POST   | `/auth/verify-email`        | Confirm email with a token from the email link          |
| POST   | `/auth/resend-verification` | Send a new verification email                           |
| POST   | `/auth/login`               | Log in, returns access and refresh tokens               |
| POST   | `/auth/refresh`             | Get a new token pair (refresh token rotation)           |
| POST   | `/auth/logout`              | Revoke the current session                              |
| POST   | `/auth/logout-all`          | Revoke all sessions of the user (requires access token) |
| GET    | `/users/me`                 | Current user (requires access token)                    |
| POST   | `/users/:id/block`          | Block user and revoke their sessions (admin)            |
| POST   | `/users/:id/unblock`        | Unblock user (admin)                                    |

Example requests: a [Bruno](https://www.usebruno.com) collection in [`apps/api-express/bruno`](apps/api-express/bruno). Open it in Bruno, select the `local` environment and run one of the `auth/Login as ...` requests first: it saves the access token for the rest of the collection.

Auth: the access token goes in the `Authorization: Bearer` header. Browsers get the refresh token in an httpOnly cookie; mobile clients send `X-Client-Type: mobile` and get it in the response body.

Errors use one format:

```json
{ "error": { "code": "NOT_FOUND", "message": "Event not found" } }
```

## Project structure

- `apps/api-express` — API on Express
- `apps/api-nest` — API on NestJS (planned)
- `apps/web` — frontend on Next.js (planned)
- `docs/` — [database schema](docs/database-schema.md), [user flows](docs/user-flow.md) and [Prisma vs Drizzle](docs/orm-comparison.md)

## Scripts

| Script                         | Description                       |
| ------------------------------ | --------------------------------- |
| `pnpm dev:express`             | Run API in watch mode             |
| `pnpm build`                   | Build all apps                    |
| `pnpm typecheck`               | Type-check all apps               |
| `pnpm lint`                    | Lint the repo                     |
| `pnpm format`                  | Format the repo                   |
| `pnpm infra:up` / `infra:down` | Start / stop local infrastructure |
