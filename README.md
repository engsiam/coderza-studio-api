# Coderza Studio API

A production-style backend for a digital studio — **projects, tasks, clients,
team members, notifications and file uploads** — built with **NestJS + TypeScript**.

> Built by **Md. Shohrab Hossain** · **INFINISOFT TECHNOLOGY** ·
> [infinisoftech.com](https://infinisoftech.com)
> Created as a backend engineering showcase for the Coderza Backend Developer
> Intern application.

**Live demo:** https://coderza-studio-api.vercel.app ·
**Swagger:** https://coderza-studio-api.vercel.app/api/docs ·
**Health:** https://coderza-studio-api.vercel.app/api/health

### Demo accounts (seeded, published on purpose)

| Role    | Email                  | Password     |
| ------- | ---------------------- | ------------ |
| Admin   | `admin@coderza.demo`   | `Admin@123`  |
| Manager | `manager@coderza.demo` | `Manager@123`|
| Member  | `member@coderza.demo`  | `Member@123` |
| Client  | `client@coderza.demo`  | `Client@123` |

```bash
curl -X POST https://coderza-studio-api.vercel.app/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@coderza.demo","password":"Admin@123"}'

curl https://coderza-studio-api.vercel.app/api/tasks?limit=5 \
  -H 'Authorization: Bearer <accessToken>'
```

## Features

- **Auth** — JWT access tokens (15 min) + **rotating refresh tokens** (7 days,
  stored SHA-256-hashed server-side, revoked on use/logout), bcrypt hashing.
- **RBAC** — `admin` / `manager` / `member` / `client` guards on every route;
  members can only update their own tasks, clients are read-only.
- **Validation** — class-validator DTOs, whitelist stripping, uniform error
  envelope `{ statusCode, message, path, timestamp }`.
- **Lists done right** — pagination, free-text search, field filters and
  sorting on every collection, with `meta { page, limit, total, totalPages }`.
- **Notifications** — in-app notifications on task assignment and project
  changes; unread counts, mark-read / mark-all-read.
- **File uploads** — multipart via multer, 5 MB cap, MIME allow-list,
  metadata stored and queryable.
- **Hardening** — helmet, CORS, rate limiting (120 req/min/IP), request
  logging interceptor, global exception filter.
- **Docs** — Swagger/OpenAPI at `/api/docs` with bearer-auth support.
- **Tests** — Jest unit tests + supertest e2e (auth, RBAC, pagination,
  refresh rotation, uploads).

## Architecture

```mermaid
flowchart LR
    Client -->|HTTPS| Vercel[Vercel serverless]
    Vercel --> Nest[NestJS on Express adapter]
    Nest --> Guards[Throttler → JwtAuthGuard → RolesGuard]
    Nest --> Pipe[ValidationPipe · DTO whitelist]
    Nest --> Modules[Auth · Users · Clients · Projects · Tasks · Notifications · Files · Health]
    Modules --> Repo{{StudioRepository interface}}
    Repo --> Memory[Seeded in-memory store<br/>live demo + tests]
    Repo -. production .-> Prisma[Prisma ORM]
    Prisma --> PG[(PostgreSQL)]
```

### Data layer (honest note)

The **live demo** runs on a **seeded in-memory repository**
(`src/store/in-memory.repository.ts`) so it deploys with zero configuration —
data resets when the serverless process cold-starts. Every service depends
only on the `StudioRepository` interface (`src/store/repository.ts`), and the
**production path is PostgreSQL via Prisma**: `prisma/schema.prisma` mirrors
the domain model 1:1 (users, clients, projects, tasks, notifications, files,
refresh tokens, with indexes and cascade rules), `docker-compose.yml` runs
Postgres + the API, and the `Dockerfile` is a multi-stage production build.
Swapping the provider in `src/store/store.module.ts` is the only wiring change.

## API reference

| Method | Path | Auth | Purpose |
| ------ | ---- | ---- | ------- |
| POST | `/api/auth/register` | public | Register (always `member` role) |
| POST | `/api/auth/login` | public | Login → access + refresh tokens |
| POST | `/api/auth/refresh` | public | Rotate refresh token |
| POST | `/api/auth/logout` | public | Revoke refresh token |
| GET | `/api/auth/me` | any | Current user |
| GET | `/api/users` | admin, manager | List team members |
| POST/PATCH/DELETE | `/api/users[/:id]` | admin | Manage users & roles |
| GET | `/api/clients` | any | List clients (`?status=`, search) |
| POST/PATCH | `/api/clients[/:id]` | admin, manager | Create/update client |
| DELETE | `/api/clients/:id` | admin | Delete client |
| GET | `/api/projects` | any | List projects with progress % |
| POST/PATCH | `/api/projects[/:id]` | admin, manager | Create/update project |
| DELETE | `/api/projects/:id` | admin | Delete project + its tasks |
| GET | `/api/tasks` | any | List tasks (status/priority/project/assignee filters) |
| POST | `/api/tasks` | admin, manager, member | Create task (notifies assignee) |
| PATCH | `/api/tasks/:id` | admin, manager, member* | Update task (*members: own only) |
| DELETE | `/api/tasks/:id` | admin, manager | Delete task |
| GET | `/api/notifications` | any | My notifications (`?unread=true`) |
| PATCH | `/api/notifications/:id/read`, `/read-all` | any | Mark read |
| POST | `/api/notifications` | admin, manager | Send notification |
| POST | `/api/files/upload` | admin, manager, member | Multipart upload (5 MB) |
| GET | `/api/files[/:id]` | any | File metadata |
| GET | `/api/stats` | any | Studio aggregates |
| GET | `/api/health` | public | Liveness probe |
| GET | `/api/docs` | public | Swagger UI |
| GET | `/` | public | Landing page with live try-it console |

All list endpoints accept `?page=&limit=&search=&sortBy=&order=asc|desc`.

## Local development

```bash
npm install
cp .env.example .env
npm run build && npm start        # http://localhost:3000
# or, with ts-node:
npm run start:dev
```

### With Docker (PostgreSQL + API)

```bash
docker compose up --build         # API on :3000, Postgres on :5432
npx prisma migrate dev            # create tables from prisma/schema.prisma
npm run prisma:seed               # demo users + client
```

### Tests

```bash
npm test          # Jest unit tests (auth, pagination, tasks)
npm run test:e2e  # supertest e2e (auth, RBAC, pagination, uploads, docs)
```

## Environment variables

| Variable | Default | Purpose |
| -------- | ------- | ------- |
| `PORT` | `3000` | HTTP port (local/Docker) |
| `JWT_ACCESS_SECRET` | dev fallback | Access-token signing secret — **set in production** |
| `JWT_REFRESH_SECRET` | dev fallback | Refresh-token signing secret — **set in production** |
| `JWT_ACCESS_TTL` | `15m` | Access-token lifetime |
| `JWT_REFRESH_TTL` | `7d` | Refresh-token lifetime |
| `CORS_ORIGIN` | `*` | Comma-separated allowed origins |
| `DATABASE_URL` | — | PostgreSQL URL for Prisma (production) |

## Project structure

```
src/
  main.ts             local server bootstrap
  serverless.ts       Vercel handler (cached Express instance)
  app.factory.ts      shared bootstrap: prefix, pipes, filters, Swagger
  app.module.ts       guards, throttler, module wiring
  landing.ts          premium landing page at GET /
  common/             types, pagination, decorators, guards, http filter/interceptor
  store/              StudioRepository interface, in-memory impl, seed data
  auth/               register/login/refresh/logout/me
  users/ clients/ projects/ tasks/ notifications/ files/ health/
prisma/               schema.prisma (PostgreSQL) + seed.ts
test/                 supertest e2e suite
api/index.js          Vercel entrypoint → dist/serverless
Dockerfile            multi-stage production image
docker-compose.yml    Postgres + API
vercel.json           build command, function config, rewrites
```

## Deployment

Deployed on **Vercel** as a Node serverless function: `vercel.json` runs
`npm run build` (tsc) and rewrites all traffic to `api/index.js`, which loads
the compiled Nest app. The same codebase runs as a long-lived server via
`npm start` or the Docker image.

---

© Md. Shohrab Hossain · INFINISOFT TECHNOLOGY · MIT licensed showcase project.
