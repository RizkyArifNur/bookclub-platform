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
make start            # start all services + Cloudflare tunnel (idempotent)
make stop             # stop everything (PM2 + Docker)
make status           # show running processes
make logs-tunnel      # tunnel process output
make logs-member      # member-web output
make logs-backend     # backend output
make restart-member   # restart member-web (e.g. after env change)
make restart-admin    # restart admin-web
make restart-backend  # rebuild + restart the backend container
```

The Cloudflare tunnel (`scripts/tunnel.sh`, run via PM2 as `tunnel`) uses a **named tunnel with permanent URLs**, not quick-tunnel random URLs:
- Member web → `https://pustaka-dev.capsbreaker.com`
- Admin web → `https://pustaka-admin.capsbreaker.com`
- Backend API → `https://pustaka-api.capsbreaker.com`
- Media (S3) → `https://pustaka-media.capsbreaker.com`

These domains are already authorized in Firebase — no per-session setup needed. The tunnel script also patches `NEXT_PUBLIC_API_URL` in each frontend's `.env.local` to the permanent backend URL on startup.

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

Backend tests load `packages/backend/.env.test` (via `bun test --env-file .env.test`) and hit a real Postgres — they are not mocked at the DB layer, only Firebase token verification is mocked per-test with `mock.module('../lib/firebase', ...)`.

Run frontend tests:

```bash
cd packages/member-web && bun run test   # vitest
cd packages/admin-web && bun run test    # vitest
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
- **Auth middleware**: `src/middleware/auth.ts` — `requireAuth` verifies JWT and sets `userId`, `role`, `userStatus` on context. `requireAdmin` enforces ADMIN role (throws 403 otherwise). `requireActive` blocks FROZEN users from writes. `optionalAuth` sets context if a valid token is present but never rejects.
- **Route groupings**: auth, users, books (mounted on `/users`), stories, comments (mounted on `/stories`), highlights (mounted on `/stories`), events, notifications, media, admin (`src/routes/admin/*`, all gated by `requireAuth` + `requireAdmin`)
- **Story content**: stored as TipTap JSON in a Prisma `Json` field. `src/lib/story-content.ts` has `extractText` and `calcReadMinutes` utilities. `src/lib/highlights.ts` diffs old vs. new extracted text on story edits and flags any `Highlight` whose underlying character range changed as `isEdited` — this is the mechanism that keeps highlights honest when an author edits a published story.
- **Media**: S3-compatible uploads via `@aws-sdk/client-s3`, presigned PUT URLs (`src/lib/s3.ts`). MinIO in dev, MinIO self-hosted in prod (`media.bookclubsjepara.org`) — `S3_ENDPOINT` is used internally for signing and `S3_PRESIGN_BASE` is the public host actually embedded in the presigned URL (they differ because the upload happens directly from the browser). `forcePathStyle` is auto-enabled whenever `S3_ENDPOINT` contains the substring `minio`.

### Authentication flow

There are two separate Firebase-token-exchange endpoints sharing the same Google Sign-In flow on the frontend, differing in who's allowed through:

1. **Member-web**: signs in with Google → Firebase SDK issues a Firebase ID token → `POST /api/v1/auth/firebase`. Backend verifies the token, upserts the user (default role `MEMBER`), returns a JWT.
2. **Admin-web**: same Google popup, but posts to `POST /api/v1/auth/firebase/admin` instead. This endpoint additionally checks the decoded email against `ADMIN_ALLOWED_EMAILS` (comma-separated allowlist, see `src/lib/admin-allowlist.ts`) and returns 403 if not listed. If allowed, the user is upserted/force-promoted to `ADMIN` role.
3. JWT stored in `localStorage` — key `pustaka_token` (member-web) / `admin_token` (admin-web).
4. All subsequent API calls send `Authorization: Bearer <token>`.
5. Backend `requireAuth` middleware validates JWT on each request; `requireAdmin` additionally checks `role === 'ADMIN'` for everything under `/api/v1/admin`.

Note: being in `ADMIN_ALLOWED_EMAILS` is what lets someone log into admin-web at all; the `role` column on `User` is what `requireAdmin` actually checks on every request. The admin login endpoint keeps these in sync by promoting on every successful login, but a user's role isn't automatically demoted if later removed from the allowlist — they just can't get a fresh ADMIN session via admin-web anymore.

### Frontend (`packages/member-web`, `packages/admin-web`)

- **Data fetching**: TanStack Query throughout. Query key factories defined per domain in `src/lib/queries/*.ts` (e.g., `storyKeys`, `eventKeys`).
- **API calls**: centralised `apiClient()` in `src/lib/api.ts` — reads JWT from localStorage, sets `Authorization` header, prefixes `NEXT_PUBLIC_API_URL + /api/v1`.
- **Auth state**: `AuthProvider` / `useAuth()` (member-web) or `useAdminAuth()` (admin-web) context in `src/lib/auth.tsx`. Wraps the app in `src/components/providers.tsx`.
- **Rich text editor** (member-web only): TipTap with custom extensions in `src/components/editor/`: `CustomParagraph` and `DropCap`, plus `ResizableImage` (wraps `@tiptap/extension-image` with a drag-resize `NodeView` in `ResizableImageView.tsx` and a ProseMirror plugin that keeps a paragraph on both sides of every image node so a text cursor is always reachable next to it). `RichEditor.tsx` is the authoring surface; `RichContent.tsx` is the read-only renderer.
- **Admin-only**: Leaflet map on `/map` showing member locations by kecamatan.

### Data model highlights (Prisma)

- `User`: roles `MEMBER | ADMIN`, statuses `ACTIVE | FROZEN | BANNED`
- `Story`: stored as TipTap JSON (`content Json`), types `CERPEN | PUISI | ESAI | LAINNYA`, statuses `DRAFT | PUBLISHED | HIDDEN`
- `Highlight`: character-offset-based text selections on a story, with threaded `HighlightComment`s, and an `isEdited` flag maintained by `src/lib/highlights.ts` (see above)
- `StoryComment`: threaded via `parentId` self-relation; can carry an emoji reaction (`StoryCommentReaction`)
- `Notification`: polymorphic — references story, highlight, or event depending on `type`

### Environment variables

Backend env vars (set in `.env` / docker-compose):
- `DATABASE_URL`, `JWT_SECRET`
- `ADMIN_ALLOWED_EMAILS` — comma-separated list of emails allowed to log in / be promoted to `ADMIN` on admin-web (see Authentication flow above)
- `FIREBASE_SERVICE_ACCOUNT_JSON` (full service account JSON as a single-line string — see `docs/firebase-setup.md`)
- `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_PUBLIC_URL`, `S3_PRESIGN_BASE` (optional — only needed when the signing endpoint and the publicly reachable endpoint differ, e.g. internal Docker hostname vs. public domain)
- `MEMBER_WEB_URL`, `ADMIN_WEB_URL` (CORS allowlist; defaults to localhost)

Frontend build-time vars (set in each package's `.env.local` for local dev):
- `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID`
- `NEXT_PUBLIC_API_URL` (default `http://localhost:3001`)
- See `docs/firebase-setup.md` for how to obtain Firebase values

### Dev infrastructure

Docker Compose dev stack adds:
- MinIO on port 9000 (console 9001) — auto-creates the `pustaka-media` bucket as public via a `minio-init` (`minio/mc`) one-shot container
- PostgreSQL on port 5432
- Backend with volume-mounted source for live reload via `bun --watch`

Production deployment lives in Dokploy (separate from this repo's docker-compose, which is dev-oriented). The `minio` + `minio-init` services there are defined as a raw Dokploy compose resource — when editing that compose, prefer single-`$` variable interpolation (`${VAR}`) for anything that needs a real value substituted by Dokploy at parse time; escaped `$${VAR}` only resolves if the *consuming* service also has that var in its own `environment:` block, otherwise it silently expands to an empty string.
