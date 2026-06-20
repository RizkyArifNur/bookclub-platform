#!/usr/bin/env bash
# Runs the named Cloudflare tunnel (pustaka-dev) with permanent URLs.
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

BACKEND_URL="https://pustaka-api.capsbreaker.com"

# Patch .env.local files with the permanent backend URL (idempotent)
for f in \
  "$REPO_ROOT/packages/member-web/.env.local" \
  "$REPO_ROOT/packages/admin-web/.env.local"; do
  if [[ -f $f ]]; then
    sed -i "s|^NEXT_PUBLIC_API_URL=.*|NEXT_PUBLIC_API_URL=$BACKEND_URL|" "$f"
  fi
done

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Pustaka dev tunnel"
echo ""
echo "  Member web  →  https://pustaka-dev.capsbreaker.com"
echo "  Admin web   →  https://pustaka-admin.capsbreaker.com"
echo "  Backend API →  $BACKEND_URL"
echo "  Media (S3)  →  https://pustaka-media.capsbreaker.com"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"

exec cloudflared tunnel --no-autoupdate run
