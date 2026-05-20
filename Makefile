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
.PHONY: migrate migrate-prod studio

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
	  --build-arg NEXT_PUBLIC_FIREBASE_API_KEY=$(NEXT_PUBLIC_FIREBASE_API_KEY) \
	  --build-arg NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$(NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN) \
	  --build-arg NEXT_PUBLIC_FIREBASE_PROJECT_ID=$(NEXT_PUBLIC_FIREBASE_PROJECT_ID) \
	  --build-arg NEXT_PUBLIC_FIREBASE_APP_ID=$(NEXT_PUBLIC_FIREBASE_APP_ID) \
	  -t pustaka-member packages/member-web/

build-admin:
	docker build \
	  --build-arg NEXT_PUBLIC_API_URL=$(NEXT_PUBLIC_API_URL) \
	  --build-arg NEXT_PUBLIC_FIREBASE_API_KEY=$(NEXT_PUBLIC_FIREBASE_API_KEY) \
	  --build-arg NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=$(NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN) \
	  --build-arg NEXT_PUBLIC_FIREBASE_PROJECT_ID=$(NEXT_PUBLIC_FIREBASE_PROJECT_ID) \
	  --build-arg NEXT_PUBLIC_FIREBASE_APP_ID=$(NEXT_PUBLIC_FIREBASE_APP_ID) \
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
