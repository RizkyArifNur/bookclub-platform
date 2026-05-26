# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

**Pustaka** is an Indonesian bookclub platform. Monorepo with three packages using Bun workspaces:

- `packages/backend` — Bun + Hono REST API on port 3001
- `packages/member-web` — Next.js 15 member-facing app on port 3000
- `packages/admin-web` — Next.js 15 admin dashboard on port 3002

## Development commands

### Daemon mode (preferred for remote development)

Everything runs in the background via PM2 + Docker detached. This is the standard workflow when working remotely.

```bash
make start            # start all services + Cloudflare tunnels (idempotent)
make stop             # stop everything (PM2 + Docker)
make status           # show running processes
make logs-tunnel      # see live public URLs (appear ~10s after start)
make logs-member      # member-web output
make logs-backend     # backend output
make restart-member   # restart member-web (e.g. after env change)
make restart-backend  # rebuild + restart backend container
```

After `make start`, the tunnel log shows the public URLs. Add the member-web URL to Firebase authorized domains once per session (URLs change on restart).

### Interactive mode (all logs in terminal)

```bash
make dev          # start all services (postgres, backend, minio, nginx)
make dev-build    # same but forces a rebuild
make down         # stop all services
make migrate      # run prisma migrate dev inside the docker backend container
make studio       # open prisma studio
make test         # run backend tests
```

Run individual packages outside Docker (for faster iteration):

```bash
bun run dev:backend   # backend with hot reload
bun run dev:member    # member-web
bun run dev:admin     # admin-web
```

Run a single backend test file:

```bash
cd packages/backend && bun test src/lib/story-content.test.ts
```

Run frontend tests:

```bash
cd packages/member-web && bun run test
cd packages/admin-web && bun run test
```

Database schema changes:

```bash
cd packages/backend && bunx prisma migrate dev   # create and apply migration
cd packages/backend && bunx prisma generate      # regenerate client after schema changes
```

## Architecture

### Backend (`packages/backend`)

- **Framework**: Hono, all routes mounted under `/api/v1`
- **ORM**: Prisma with PostgreSQL; schema at `packages/backend/prisma/schema.prisma`
- **Auth middleware**: `src/middleware/auth.ts` — `requireAuth` verifies JWT and sets `userId`, `role`, `userStatus` on context. `requireAdmin` enforces ADMIN role. `requireActive` blocks FROZEN users from writes.
- **Route groupings**: auth, users, books (mounted on `/users`), stories, comments (mounted on `/stories`), highlights (mounted on `/stories`), events, notifications, media, admin
- **Story content**: stored as TipTap JSON in a Prisma `Json` field. `src/lib/story-content.ts` has `extractText` and `calcReadMinutes` utilities.
- **Media**: S3-compatible uploads via `@aws-sdk/client-s3`. MinIO in dev, Cloudflare R2 in prod.

### Authentication flow

1. Member signs in with Google → Firebase SDK issues a Firebase ID token → frontend sends it to `POST /api/v1/auth/firebase`
2. Backend verifies token, upserts user, returns a JWT access token
3. JWT stored in `localStorage` under key `pustaka_token`
4. All subsequent API calls send `Authorization: Bearer <token>`
5. Backend `requireAuth` middleware validates JWT on each request

### Frontend (`packages/member-web`, `packages/admin-web`)

- **Data fetching**: TanStack Query throughout. Query key factories defined per domain in `src/lib/queries/*.ts` (e.g., `storyKeys`, `eventKeys`).
- **API calls**: centralised `apiClient()` in `src/lib/api.ts` — reads JWT from localStorage, sets `Authorization` header, prefixes `NEXT_PUBLIC_API_URL + /api/v1`.
- **Auth state**: `AuthProvider` / `useAuth()` context in `src/lib/auth.tsx` (member-web). Wraps the app in `src/components/providers.tsx`.
- **Rich text editor** (member-web only): TipTap with custom extensions `CustomParagraph` and `DropCap` in `src/components/editor/`. `RichEditor.tsx` is the authoring surface; `RichContent.tsx` is the read-only renderer.
- **Admin-only**: Leaflet map on `/map` showing member locations by kecamatan.

### Data model highlights (Prisma)

- `User`: roles `MEMBER | ADMIN`, statuses `ACTIVE | FROZEN | BANNED`
- `Story`: stored as TipTap JSON (`content Json`), types `CERPEN | PUISI | ESAI | LAINNYA`, statuses `DRAFT | PUBLISHED | HIDDEN`
- `Highlight`: character-offset-based text selections on a story, with threaded `HighlightComment`s
- `StoryComment`: threaded via `parentId` self-relation; can carry an emoji reaction (`StoryCommentReaction`)
- `Notification`: polymorphic — references story, highlight, or event depending on `type`

### Environment variables

Backend env vars (set in `.env` / docker-compose):
- `DATABASE_URL`, `JWT_SECRET`
- `FIREBASE_SERVICE_ACCOUNT_JSON` (full service account JSON as a single-line string — see `docs/firebase-setup.md`)
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL`
- `MEMBER_WEB_URL`, `ADMIN_WEB_URL` (CORS allowlist; defaults to localhost)

Frontend build-time vars (set in each package's `.env.local` for local dev):
- `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`)
- See `docs/firebase-setup.md` for how to obtain Firebase values

### Dev infrastructure

Docker Compose dev stack adds:
- MinIO on port 9000 (console 9001) — auto-creates the `pustaka-media` bucket as public
- PostgreSQL on port 5432
- Backend with volume-mounted source for live reload via `bun --watch`
