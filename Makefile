# ── Config ────────────────────────────────────────────────────────────────────
VPS_USER ?= ubuntu
VPS_HOST ?= your-vps-ip-or-hostname
APP_DIR  ?= /app/pustaka

DC = docker compose -f docker-compose.yml -f docker-compose.dev.yml

# ── Daemon dev (PM2 + Docker detached) ───────────────────────────────────────
# Use this for remote development: everything runs in the background,
# tunnels are opened automatically, and frontends auto-restart on changes.
#
#   make start          — start all services + tunnels (idempotent)
#   make stop           — stop everything
#   make status         — show what's running
#   make logs-tunnel    — see live tunnel URLs
#   make logs-member    — member-web output
#   make logs-backend   — backend output
#   make restart-member — restart just member-web (e.g. after .env.local change)
#   make restart-backend— rebuild + restart the backend container

.PHONY: start stop status \
        logs-tunnel logs-member logs-admin logs-backend \
        restart-member restart-admin restart-backend

start:
	@# Free ports if something else is squatting on them
	@for port in 7000 7002; do \
	  pid=$$(lsof -ti :$$port 2>/dev/null || true); \
	  if [ -n "$$pid" ]; then \
	    echo "Port $$port in use by PID $$pid ($$(ps -p $$pid -o comm= 2>/dev/null)) — killing..."; \
	    kill $$pid 2>/dev/null || true; sleep 1; \
	  fi; \
	done
	$(DC) up -d
	@pm2 delete tunnel member-web admin-web 2>/dev/null || true
	pm2 start pm2.config.js
	@echo ""
	@echo "Dev environment started:"
	@echo "  Member web  →  https://pustaka-dev.capsbreaker.com"
	@echo "  Admin web   →  https://pustaka-admin.capsbreaker.com"
	@echo "  Backend API →  https://pustaka-api.capsbreaker.com"

stop:
	@pm2 delete tunnel member-web admin-web 2>/dev/null || true
	$(DC) down

status:
	@echo "── PM2 ──────────────────────────────────────────────────────────"
	@pm2 list
	@echo ""
	@echo "── Docker ───────────────────────────────────────────────────────"
	@$(DC) ps

logs-tunnel:
	pm2 logs tunnel --lines 200

logs-member:
	pm2 logs member-web --lines 100

logs-admin:
	pm2 logs admin-web --lines 100

logs-backend:
	$(DC) logs -f backend

restart-member:
	pm2 restart member-web --update-env

restart-admin:
	pm2 restart admin-web --update-env

restart-backend:
	$(DC) up -d --build backend

# ── Interactive dev (all logs in current terminal) ────────────────────────────
.PHONY: dev dev-build down logs ps tunnel tunnel-all

dev:
	cp -n .env.example .env 2>/dev/null || true
	$(DC) up

dev-build:
	$(DC) up --build

down:
	$(DC) down

logs:
	$(DC) logs -f backend

ps:
	$(DC) ps

tunnel:
	@./scripts/tunnel.sh

tunnel-all:
	@./scripts/tunnel.sh --admin

# ── Database ──────────────────────────────────────────────────────────────────
.PHONY: migrate migrate-prod studio

migrate:
	$(DC) exec backend bunx prisma migrate dev

migrate-prod:
	docker compose exec backend bunx prisma migrate deploy

studio:
	$(DC) exec backend bunx prisma studio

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
