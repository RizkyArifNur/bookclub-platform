# Firebase Local Development

How to configure Firebase Auth for local development. Assumes the Firebase project is already created (see `docs/firebase-setup.md`).

---

## Environment variables

Firebase requires variables in two places:

### Root `.env` — backend (and Docker Compose)

```dotenv
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}
```

This is the service account key JSON collapsed to a single line. The Docker Compose backend service reads it from here.

### Per-package `.env.local` — frontends

Both `packages/member-web` and `packages/admin-web` need their own `.env.local`:

```dotenv
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=<project-id>.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=<project-id>
NEXT_PUBLIC_FIREBASE_APP_ID=1:...:web:...
```

These are build-time variables baked into the Next.js bundle. They are safe to expose — Firebase API keys are not secrets (they identify your project, not grant admin access).

> Use the same Firebase project for local dev as production, or create a separate `pustaka-dev` project if you want isolation.

---

## Running locally

```bash
# Option A — full Docker stack (recommended)
cp .env.example .env   # fill in FIREBASE_SERVICE_ACCOUNT_JSON
make dev

# Option B — packages individually (faster iteration)
bun run dev:backend    # reads .env in repo root via docker or locally
bun run dev:member     # reads packages/member-web/.env.local
bun run dev:admin      # reads packages/admin-web/.env.local
```

---

## Authorized domains for localhost

`localhost` is pre-authorized in every Firebase project by default — no console changes needed for local dev. If you're using a custom local hostname (e.g. `pustaka.local`), add it under:

**Firebase console → Authentication → Settings → Authorized domains**

---

## Common issues

**Sign-in popup is blocked**
The browser blocked the popup. Call `signInWithPopup` directly from a user gesture (button click), not from a `useEffect` or timer.

**`auth/unauthorized-domain` error**
Your local or staging domain is not in Firebase's authorized domains list. Add it in the console (see above).

**`FIREBASE_SERVICE_ACCOUNT_JSON` parse error on backend startup**
The JSON isn't valid single-line JSON. Re-encode it:
```bash
cat serviceAccountKey.json | jq -c . 
```
Paste the output (no surrounding quotes) as the env var value.

**`auth/id-token-expired`**
Firebase ID tokens expire after 1 hour. The frontend should call `user.getIdToken(true)` (force refresh) before sending to the backend if the session may be stale. The backend returns `400` on an expired token — the frontend should re-authenticate.
