# Firebase Auth Migration Design

**Date:** 2026-05-20
**Status:** Approved
**Scope:** Replace Google GSI + manual tokeninfo verification with Firebase Authentication (full Firebase SDK on frontends, Firebase Admin SDK on backend)

---

## Motivation

The current Google Sign-In implementation verifies ID tokens by calling Google's `tokeninfo` endpoint manually. Migrating to Firebase:

- Unlocks future auth providers (email/password, phone/OTP) without changing the backend token-verification path
- Uses the Firebase Admin SDK for proper, SDK-managed token verification instead of a manual HTTP call
- Establishes Firebase as the auth boundary for all future provider additions

---

## Architecture

The overall auth boundary is unchanged — the frontend gets a short-lived provider token, sends it to the backend, which validates it and issues its own long-lived JWT for all subsequent API calls.

```
Before: Google GSI → Google ID token → POST /auth/google → tokeninfo endpoint → our JWT
After:  Firebase SDK → Firebase ID token → POST /auth/firebase → firebase-admin.verifyIdToken → our JWT
```

Firebase is used only at the login boundary. The backend's own HS256 JWT (7-day) continues to protect all API routes via the existing `requireAuth` middleware — no changes there.

---

## Backend

### New: `packages/backend/src/lib/firebase.ts`

Initializes the Firebase Admin SDK once (guarded against double-init in hot-reload environments):

```ts
import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

if (!getApps().length) {
  initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON!)) })
}

export const firebaseAuth = getAuth()
```

### Remove: `packages/backend/src/lib/google.ts`

The `verifyGoogleToken()` function and its `GOOGLE_CLIENT_ID` dependency are deleted entirely.

### Changed: `packages/backend/src/routes/auth.ts`

- Route renamed from `POST /google` to `POST /firebase`
- Token verification: `verifyGoogleToken(idToken)` → `firebaseAuth.verifyIdToken(idToken)`
- User upsert: `googleId: decoded.uid` → `firebaseUid: decoded.uid`; name/email/picture come from `decoded.name`, `decoded.email`, `decoded.picture`
- Error handling: catch Firebase `auth/id-token-expired`, `auth/argument-error`, etc. and return `400`

### Changed: Prisma schema (`packages/backend/prisma/schema.prisma`)

```diff
- googleId  String  @unique
+ firebaseUid String @unique
```

Migration: `prisma migrate dev --name rename_google_id_to_firebase_uid`

### New env var (backend)

| Variable | Description |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT_JSON` | Full service account JSON as a single-line string |

Remove: `GOOGLE_CLIENT_ID`

---

## Frontend — member-web

### Changed: `packages/member-web/src/app/layout.tsx`

Remove the `<Script src="https://accounts.google.com/gsi/client" strategy="beforeInteractive" />` tag. Nothing else changes in layout.

### New: `packages/member-web/src/lib/firebase.ts`

```ts
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey:    process.env.NEXT_PUBLIC_FIREBASE_API_KEY!,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN!,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID!,
  appId:     process.env.NEXT_PUBLIC_FIREBASE_APP_ID!,
}

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig)
export const firebaseAuth = getAuth(app)
```

### Changed: `packages/member-web/src/components/auth/GoogleSignIn.tsx`

Replace the GSI `window.google.accounts.id` rendering with Firebase popup sign-in:

```ts
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { firebaseAuth } from '@/lib/firebase'

export function GoogleSignIn() {
  const { login } = useAuth()
  const router = useRouter()

  async function handleSignIn() {
    const result = await signInWithPopup(firebaseAuth, new GoogleAuthProvider())
    const idToken = await result.user.getIdToken()
    await login(idToken)
    router.push('/')
  }

  return <button onClick={handleSignIn}>Masuk dengan Google</button>
}
```

The button styling should match the existing design system (var(--ink), var(--paper-3), var(--font-meta), etc.).

### Changed: `packages/member-web/src/lib/auth.tsx`

One-line change: `login()` calls `POST /auth/firebase` instead of `POST /auth/google`.

### New env vars (member-web, build-time)

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web app API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `<project-id>.firebaseapp.com` |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID |

Remove: `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

---

## Frontend — admin-web

Admin-web has its own duplicated auth pattern. Same three changes apply:

- **`packages/admin-web/src/lib/firebase.ts`** — same as member-web's firebase.ts
- **`packages/admin-web/src/app/login/page.tsx`** — replace GSI script injection + `window.google.accounts.id` with `signInWithPopup` (currently the GSI script is injected dynamically in a `useEffect`)
- **`packages/admin-web/src/lib/auth.tsx`** — `login()` calls `POST /auth/firebase`

Same four `NEXT_PUBLIC_FIREBASE_*` env vars. Remove `NEXT_PUBLIC_GOOGLE_CLIENT_ID`.

---

## Setup guides

| File | Purpose |
|---|---|
| `docs/firebase-setup.md` | One-time Firebase project configuration (Firebase console steps, service account, authorized domains) |
| `docs/firebase-local-dev.md` | Day-to-day developer reference for env vars and local dev setup |

---

## Files changed summary

| File | Action |
|---|---|
| `packages/backend/package.json` | Add `firebase-admin` dependency (`bun add firebase-admin`) |
| `packages/backend/src/lib/google.ts` | Delete |
| `packages/backend/src/lib/firebase.ts` | Create |
| `packages/backend/src/routes/auth.ts` | Modify (route + verification) |
| `packages/backend/prisma/schema.prisma` | Modify (field rename) |
| `packages/backend/prisma/migrations/…` | Create (auto-generated) |
| `packages/member-web/package.json` | Add `firebase` dependency (`bun add firebase`) |
| `packages/member-web/src/app/layout.tsx` | Modify (remove GSI script) |
| `packages/member-web/src/lib/firebase.ts` | Create |
| `packages/member-web/src/components/auth/GoogleSignIn.tsx` | Modify |
| `packages/member-web/src/lib/auth.tsx` | Modify (endpoint name) |
| `packages/admin-web/package.json` | Add `firebase` dependency (`bun add firebase`) |
| `packages/admin-web/src/lib/firebase.ts` | Create |
| `packages/admin-web/src/app/login/page.tsx` | Modify |
| `packages/admin-web/src/lib/auth.tsx` | Modify (endpoint name) |
| `.env.example` | Modify (swap env var names) |
| `CLAUDE.md` | Modify (update env var docs) |
| `docs/firebase-setup.md` | Create |
| `docs/firebase-local-dev.md` | Create |

---

## Out of scope

- Email/password or phone auth providers (future work, no backend changes needed when added)
- Firebase token refresh — the backend JWT refresh endpoint (`POST /auth/refresh`) is unchanged
- Any changes to `requireAuth`, `requireAdmin`, or `requireActive` middleware
