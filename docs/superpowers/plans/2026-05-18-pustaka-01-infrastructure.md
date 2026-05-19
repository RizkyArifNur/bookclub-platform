# Pustaka — Phase 1: Infrastructure & Monorepo

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Set up the monorepo, Docker Compose environment, Dockerfiles, Nginx config, and Makefile so all subsequent phases have a working local dev environment with `make dev`.

**Architecture:** Bun workspace monorepo with 3 packages. Docker Compose v2 orchestrates PostgreSQL, MinIO (dev), and Nginx. Each Next.js package has a two-stage Dockerfile (Bun build → Nginx serve static). Backend has a single-stage Bun Dockerfile.

**Tech Stack:** Bun workspace, Docker Compose, Nginx alpine, PostgreSQL 16 alpine, MinIO, Make

---

## File Map

**Create at root:**
- `package.json` — workspace root (no runtime deps, just workspace config)
- `tsconfig.base.json` — shared TypeScript base config
- `.env.example` — all env vars documented
- `.gitignore`
- `docker-compose.yml` — production: nginx + backend + postgres
- `docker-compose.dev.yml` — dev override: expose ports, add minio, hot-reload
- `Makefile`
- `nginx/conf.d/default.conf` — server blocks for member, admin, api subdomains

**Create in packages/backend:**
- `package.json`
- `tsconfig.json`
- `Dockerfile`
- `src/index.ts` — minimal Hono health-check app (enough to verify container runs)

**Create in packages/member-web:**
- `package.json`
- `tsconfig.json`
- `next.config.ts` — `output: 'export'`
- `tailwind.config.ts`
- `postcss.config.js`
- `src/app/layout.tsx` — root layout
- `src/app/page.tsx` — placeholder homepage
- `nginx.conf` — per-container nginx config for static files
- `Dockerfile`

**Create in packages/admin-web:** (identical structure to member-web)
- Same files as member-web

---

### Task 1: Monorepo root scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `.env.example`

- [ ] **Step 1: Create root package.json**

```json
{
  "name": "bookclub-platform",
  "private": true,
  "workspaces": ["packages/*"],
  "scripts": {
    "dev:backend": "cd packages/backend && bun run dev",
    "dev:member": "cd packages/member-web && bun run dev",
    "dev:admin": "cd packages/admin-web && bun run dev"
  }
}
```

- [ ] **Step 2: Create tsconfig.base.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  }
}
```

- [ ] **Step 3: Create .gitignore**

```
node_modules/
.next/
out/
dist/
.env
.env.local
*.log
.superpowers/
.DS_Store
```

- [ ] **Step 4: Create .env.example**

```env
# PostgreSQL
POSTGRES_DB=pustaka
POSTGRES_USER=pustaka
POSTGRES_PASSWORD=changeme

# Backend
DATABASE_URL=postgresql://pustaka:changeme@postgres:5432/pustaka
JWT_SECRET=change-this-to-a-random-64-char-string
GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com

# Storage (S3-compatible)
# Dev: use MinIO defaults below. Prod: replace with Cloudflare R2 values.
S3_ENDPOINT=http://minio:9000
S3_BUCKET=pustaka-media
S3_ACCESS_KEY_ID=minioadmin
S3_SECRET_ACCESS_KEY=minioadmin
S3_PUBLIC_URL=http://localhost:9000/pustaka-media

# Frontend (build-time)
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your-google-oauth-client-id.apps.googleusercontent.com
```

- [ ] **Step 5: Commit**

```bash
git init
git add package.json tsconfig.base.json .gitignore .env.example
git commit -m "chore: init monorepo root"
```

---

### Task 2: Backend package scaffold

**Files:**
- Create: `packages/backend/package.json`
- Create: `packages/backend/tsconfig.json`
- Create: `packages/backend/src/index.ts`

- [ ] **Step 1: Create packages/backend/package.json**

```json
{
  "name": "@pustaka/backend",
  "private": true,
  "scripts": {
    "dev": "bun run --watch src/index.ts",
    "start": "bun run src/index.ts",
    "test": "bun test --env-file .env.test",
    "db:generate": "bunx prisma generate",
    "db:migrate": "bunx prisma migrate dev",
    "db:deploy": "bunx prisma migrate deploy",
    "db:studio": "bunx prisma studio"
  },
  "dependencies": {
    "@aws-sdk/client-s3": "^3.670.0",
    "@aws-sdk/s3-request-presigner": "^3.670.0",
    "@hono/zod-validator": "^0.4.1",
    "@prisma/client": "^5.22.0",
    "hono": "^4.6.0",
    "jose": "^5.9.6",
    "zod": "^3.23.8"
  },
  "devDependencies": {
    "@types/bun": "^1.1.13",
    "prisma": "^5.22.0"
  }
}
```

- [ ] **Step 2: Create packages/backend/tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "types": ["bun-types"]
  },
  "include": ["src", "prisma"]
}
```

- [ ] **Step 3: Create minimal src/index.ts (health check only — full app in Phase 2)**

```typescript
import { Hono } from 'hono'
import { logger } from 'hono/logger'

const app = new Hono().basePath('/api/v1')

app.use('*', logger())
app.get('/health', (c) => c.json({ status: 'ok', service: 'pustaka-backend' }))

export default {
  port: parseInt(process.env.PORT ?? '3001'),
  fetch: app.fetch,
}

export { app }
```

- [ ] **Step 4: Install backend deps**

```bash
cd packages/backend && bun install
```

Expected: `bun.lockb` created, `node_modules/` populated.

- [ ] **Step 5: Smoke test**

```bash
cd packages/backend && bun run dev
# In another terminal:
curl http://localhost:3001/api/v1/health
```

Expected: `{"status":"ok","service":"pustaka-backend"}`

- [ ] **Step 6: Commit**

```bash
git add packages/backend/
git commit -m "chore: scaffold backend package"
```

---

### Task 3: Member Web package scaffold

**Files:**
- Create: `packages/member-web/package.json`
- Create: `packages/member-web/tsconfig.json`
- Create: `packages/member-web/next.config.ts`
- Create: `packages/member-web/tailwind.config.ts`
- Create: `packages/member-web/postcss.config.js`
- Create: `packages/member-web/src/app/layout.tsx`
- Create: `packages/member-web/src/app/page.tsx`
- Create: `packages/member-web/src/app/globals.css`

- [ ] **Step 1: Create packages/member-web/package.json**

```json
{
  "name": "@pustaka/member-web",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start",
    "test": "vitest"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.59.20",
    "@tanstack/react-query-devtools": "^5.59.20",
    "next": "15.0.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0.1",
    "@testing-library/user-event": "^14.5.2",
    "@types/node": "^22.9.0",
    "@types/react": "^19.0.1",
    "@types/react-dom": "^19.0.1",
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.6.3",
    "vitest": "^2.1.4"
  }
}
```

- [ ] **Step 2: Create next.config.ts**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'export',          // static export → out/
  trailingSlash: true,       // required for nginx try_files
  images: { unoptimized: true }, // no Next.js image server in static export
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001',
    NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '',
  },
}

export default nextConfig
```

- [ ] **Step 3: Create tailwind.config.ts**

```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper:    '#f5e9d8',
        'paper-2':'#ede0cc',
        'paper-3':'#e8d4bb',
        ink:      '#1f1611',
        'ink-soft':'#3d2b1f',
        'ink-mute':'#6b4f3a',
        'ink-faint':'#9c7a62',
        brick:    '#8b3a2a',
        gold:     '#e8c97a',
      },
      fontFamily: {
        display: ['Playfair Display', 'Georgia', 'serif'],
        body:    ['Lora', 'Georgia', 'serif'],
        meta:    ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 4: Create postcss.config.js**

```js
module.exports = {
  plugins: { tailwindcss: {}, autoprefixer: {} },
}
```

- [ ] **Step 5: Create tsconfig.json**

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "lib": ["dom", "dom.iterable", "esnext"],
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 6: Create src/app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,500;1,400&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --paper:     #f5e9d8;
  --paper-2:   #ede0cc;
  --paper-3:   #e8d4bb;
  --ink:       #1f1611;
  --ink-soft:  #3d2b1f;
  --ink-mute:  #6b4f3a;
  --ink-faint: #9c7a62;
  --brick:     #8b3a2a;
  --gold:      #e8c97a;
  --border:    rgba(31, 22, 17, 0.12);
}

body {
  background-color: var(--paper);
  color: var(--ink);
  font-family: 'Lora', Georgia, serif;
  -webkit-font-smoothing: antialiased;
}

.masthead {
  font-family: 'Playfair Display', Georgia, serif;
  font-weight: 400;
}

.smallcaps {
  font-family: 'JetBrains Mono', monospace;
  font-size: 0.65rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.rule {
  border: none;
  border-top: 1px solid var(--ink);
  margin: 0;
}

.rule-thin {
  border: none;
  border-top: 0.5px solid var(--border);
  margin: 0;
}
```

- [ ] **Step 7: Create src/app/layout.tsx (placeholder — React Query provider added in Phase 3)**

```tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pustaka — Bookclub Jepara',
  description: 'Komunitas pembaca dan penulis di Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 8: Create src/app/page.tsx (placeholder)**

```tsx
export default function HomePage() {
  return (
    <main style={{ padding: 24 }}>
      <h1 className="masthead" style={{ fontSize: 40 }}>Pustaka</h1>
      <p className="smallcaps">Bookclub Jepara</p>
    </main>
  )
}
```

- [ ] **Step 9: Install deps and verify build**

```bash
cd packages/member-web && bun install && bun run build
```

Expected: `out/` folder created with `index.html`.

- [ ] **Step 10: Commit**

```bash
git add packages/member-web/
git commit -m "chore: scaffold member-web package"
```

---

### Task 4: Admin Web package scaffold

**Files:** Same structure as member-web but port 3002.

- [ ] **Step 1: Copy member-web structure, change package name and port**

Create `packages/admin-web/package.json`:

```json
{
  "name": "@pustaka/admin-web",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3002",
    "build": "next build",
    "start": "next start -p 3002",
    "test": "vitest"
  },
  "dependencies": {
    "@tanstack/react-query": "^5.59.20",
    "@tanstack/react-query-devtools": "^5.59.20",
    "leaflet": "^1.9.4",
    "@types/leaflet": "^1.9.14",
    "next": "15.0.3",
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@testing-library/react": "^16.0.1",
    "@types/node": "^22.9.0",
    "@types/react": "^19.0.1",
    "@types/react-dom": "^19.0.1",
    "@vitejs/plugin-react": "^4.3.3",
    "autoprefixer": "^10.4.20",
    "postcss": "^8.4.47",
    "tailwindcss": "^3.4.14",
    "typescript": "^5.6.3",
    "vitest": "^2.1.4"
  }
}
```

- [ ] **Step 2: Create next.config.ts, tailwind.config.ts, postcss.config.js, tsconfig.json**

Same content as member-web for all four files. (The tailwind config is identical; design tokens are shared.)

- [ ] **Step 3: Create src/app/globals.css**

Same content as member-web globals.css.

- [ ] **Step 4: Create src/app/layout.tsx placeholder**

```tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Pustaka Admin',
  description: 'Admin panel — Bookclub Jepara',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 5: Create src/app/page.tsx placeholder**

```tsx
export default function AdminDashboard() {
  return (
    <main style={{ padding: 24 }}>
      <h1 className="masthead" style={{ fontSize: 32 }}>Pustaka Admin</h1>
    </main>
  )
}
```

- [ ] **Step 6: Install and verify build**

```bash
cd packages/admin-web && bun install && bun run build
```

Expected: `out/` created.

- [ ] **Step 7: Commit**

```bash
git add packages/admin-web/
git commit -m "chore: scaffold admin-web package"
```

---

### Task 5: Docker Compose

**Files:**
- Create: `docker-compose.yml`
- Create: `docker-compose.dev.yml`

- [ ] **Step 1: Create docker-compose.yml**

```yaml
services:
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/conf.d:/etc/nginx/conf.d:ro
      - member_static:/usr/share/nginx/member:ro
      - admin_static:/usr/share/nginx/admin:ro
      - certbot_certs:/etc/letsencrypt:ro
      - certbot_www:/var/www/certbot:ro
    depends_on:
      - backend
    restart: unless-stopped

  backend:
    build:
      context: packages/backend
      dockerfile: Dockerfile
    environment:
      DATABASE_URL: ${DATABASE_URL}
      JWT_SECRET: ${JWT_SECRET}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      S3_ENDPOINT: ${S3_ENDPOINT}
      S3_BUCKET: ${S3_BUCKET}
      S3_ACCESS_KEY_ID: ${S3_ACCESS_KEY_ID}
      S3_SECRET_ACCESS_KEY: ${S3_SECRET_ACCESS_KEY}
      S3_PUBLIC_URL: ${S3_PUBLIC_URL}
    depends_on:
      postgres:
        condition: service_healthy
    restart: unless-stopped

  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: ${POSTGRES_DB:-pustaka}
      POSTGRES_USER: ${POSTGRES_USER:-pustaka}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER:-pustaka}"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

volumes:
  postgres_data:
  member_static:
  admin_static:
  certbot_certs:
  certbot_www:
```

- [ ] **Step 2: Create docker-compose.dev.yml**

```yaml
services:
  postgres:
    ports:
      - "5432:5432"

  backend:
    build:
      context: packages/backend
      dockerfile: Dockerfile
    volumes:
      - ./packages/backend/src:/app/src:ro
      - ./packages/backend/prisma:/app/prisma:ro
    environment:
      NODE_ENV: development
    command: bun run --watch src/index.ts
    ports:
      - "3001:3001"

  minio:
    image: minio/minio
    ports:
      - "9000:9000"
      - "9001:9001"
    environment:
      MINIO_ROOT_USER: ${S3_ACCESS_KEY_ID:-minioadmin}
      MINIO_ROOT_PASSWORD: ${S3_SECRET_ACCESS_KEY:-minioadmin}
    volumes:
      - minio_data:/data
    command: server /data --console-address ":9001"
    restart: unless-stopped

  # Creates the MinIO bucket on first run
  minio-init:
    image: minio/mc
    depends_on:
      - minio
    entrypoint: >
      /bin/sh -c "
      sleep 3;
      mc alias set local http://minio:9000 $${MINIO_ROOT_USER:-minioadmin} $${MINIO_ROOT_PASSWORD:-minioadmin};
      mc mb --ignore-existing local/${S3_BUCKET:-pustaka-media};
      mc anonymous set public local/${S3_BUCKET:-pustaka-media};
      "

volumes:
  minio_data:
```

- [ ] **Step 3: Commit**

```bash
git add docker-compose.yml docker-compose.dev.yml
git commit -m "chore: add Docker Compose configs"
```

---

### Task 6: Dockerfiles

**Files:**
- Create: `packages/backend/Dockerfile`
- Create: `packages/member-web/Dockerfile`
- Create: `packages/member-web/nginx.conf`
- Create: `packages/admin-web/Dockerfile`
- Create: `packages/admin-web/nginx.conf`

- [ ] **Step 1: Create packages/backend/Dockerfile**

```dockerfile
FROM oven/bun:1-alpine AS base
WORKDIR /app

# Install production dependencies
FROM base AS deps
COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile --production

# Copy Prisma client (needed at runtime)
FROM base AS runner
COPY --from=deps /app/node_modules ./node_modules
COPY src ./src
COPY prisma ./prisma

# Generate Prisma client
RUN bunx prisma generate

EXPOSE 3001
CMD ["bun", "run", "src/index.ts"]
```

- [ ] **Step 2: Create packages/member-web/nginx.conf (per-container, for static files)**

```nginx
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # SPA fallback — required because Next.js static export uses /path/index.html
    location / {
        try_files $uri $uri/ $uri.html /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;
    gzip_min_length 1000;

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff2)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

- [ ] **Step 3: Create packages/member-web/Dockerfile**

```dockerfile
# Stage 1: Build Next.js static export
FROM oven/bun:1-alpine AS builder
WORKDIR /app

COPY package.json bun.lockb ./
RUN bun install --frozen-lockfile

COPY . .

ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID

RUN bun run build
# Output: /app/out/

# Stage 2: Serve with Nginx
FROM nginx:alpine AS runner
COPY --from=builder /app/out /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

- [ ] **Step 4: Create packages/admin-web/nginx.conf and packages/admin-web/Dockerfile**

Same content as member-web for both files. (Identical — the static file serving logic is the same.)

- [ ] **Step 5: Test backend Dockerfile builds**

```bash
docker build -t pustaka-backend packages/backend/
```

Expected: Image built, no errors.

- [ ] **Step 6: Test member-web Dockerfile builds**

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=http://localhost:3001 \
  --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID=test \
  -t pustaka-member packages/member-web/
```

Expected: Image built with `out/` served by Nginx.

- [ ] **Step 7: Commit**

```bash
git add packages/backend/Dockerfile packages/member-web/Dockerfile packages/member-web/nginx.conf \
        packages/admin-web/Dockerfile packages/admin-web/nginx.conf
git commit -m "chore: add Dockerfiles for all packages"
```

---

### Task 7: Nginx reverse proxy config

**Files:**
- Create: `nginx/conf.d/default.conf`

- [ ] **Step 1: Create nginx/conf.d/default.conf**

```nginx
# Redirect HTTP to HTTPS
server {
    listen 80;
    server_name pustaka.id www.pustaka.id admin.pustaka.id api.pustaka.id;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}

# Member web
server {
    listen 443 ssl;
    server_name pustaka.id www.pustaka.id;

    ssl_certificate /etc/letsencrypt/live/pustaka.id/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pustaka.id/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /usr/share/nginx/member;
    index index.html;

    location / {
        try_files $uri $uri/ $uri.html /index.html;
    }

    gzip on;
    gzip_types text/plain text/css application/javascript application/json;
}

# Admin web
server {
    listen 443 ssl;
    server_name admin.pustaka.id;

    ssl_certificate /etc/letsencrypt/live/pustaka.id/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pustaka.id/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    root /usr/share/nginx/admin;
    index index.html;

    location / {
        try_files $uri $uri/ $uri.html /index.html;
    }
}

# Backend API
server {
    listen 443 ssl;
    server_name api.pustaka.id;

    ssl_certificate /etc/letsencrypt/live/pustaka.id/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/pustaka.id/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://backend:3001;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Allow large file uploads (poster acara)
        client_max_body_size 10M;
    }
}
```

- [ ] **Step 2: Commit**

```bash
git add nginx/
git commit -m "chore: add Nginx reverse proxy config"
```

---

### Task 8: Makefile

**Files:**
- Create: `Makefile`

- [ ] **Step 1: Create Makefile**

```makefile
# ── Config ────────────────────────────────────────────────────────────────────
VPS_USER ?= ubuntu
VPS_HOST ?= your-vps-ip-or-hostname
APP_DIR  ?= /app/pustaka

# ── Local Development ─────────────────────────────────────────────────────────
.PHONY: dev dev-build down logs ps

dev:
	cp -n .env.example .env 2>/dev/null || true
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up

dev-build:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

down:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml down

logs:
	docker compose logs -f backend

ps:
	docker compose ps

# ── Database ──────────────────────────────────────────────────────────────────
.PHONY: migrate migrate-prod studio seed

migrate:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml \
	  exec backend bunx prisma migrate dev

migrate-prod:
	docker compose exec backend bunx prisma migrate deploy

studio:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml \
	  exec backend bunx prisma studio

# ── Build ─────────────────────────────────────────────────────────────────────
.PHONY: build build-backend build-member build-admin

build: build-backend build-member build-admin

build-backend:
	docker build -t pustaka-backend packages/backend/

build-member:
	docker build \
	  --build-arg NEXT_PUBLIC_API_URL=$(NEXT_PUBLIC_API_URL) \
	  --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID=$(NEXT_PUBLIC_GOOGLE_CLIENT_ID) \
	  -t pustaka-member packages/member-web/

build-admin:
	docker build \
	  --build-arg NEXT_PUBLIC_API_URL=$(NEXT_PUBLIC_API_URL) \
	  --build-arg NEXT_PUBLIC_GOOGLE_CLIENT_ID=$(NEXT_PUBLIC_GOOGLE_CLIENT_ID) \
	  -t pustaka-admin packages/admin-web/

# ── Deploy ────────────────────────────────────────────────────────────────────
.PHONY: deploy prod-up

deploy:
	rsync -avz --exclude node_modules --exclude .git --exclude out --exclude .next \
	  . $(VPS_USER)@$(VPS_HOST):$(APP_DIR)
	ssh $(VPS_USER)@$(VPS_HOST) "cd $(APP_DIR) && make prod-up"

prod-up:
	docker compose pull
	docker compose up -d --build
	make migrate-prod

# ── Test ──────────────────────────────────────────────────────────────────────
.PHONY: test test-backend

test: test-backend

test-backend:
	cd packages/backend && bun test
```

- [ ] **Step 2: Verify `make dev` starts all services**

```bash
cp .env.example .env
# Edit .env: set POSTGRES_PASSWORD to anything for dev
make dev
```

Expected output: postgres healthy → minio starts → backend starts and logs `Listening on port 3001`.

- [ ] **Step 3: Verify health check**

```bash
curl http://localhost:3001/api/v1/health
```

Expected: `{"status":"ok","service":"pustaka-backend"}`

- [ ] **Step 4: Commit**

```bash
git add Makefile
git commit -m "chore: add Makefile with dev/deploy/test targets"
```

---

**Phase 1 complete.** `make dev` should bring up Postgres, MinIO, and the backend health-check endpoint. Proceed to Phase 2 (Backend).
