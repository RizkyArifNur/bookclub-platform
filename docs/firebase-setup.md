# Firebase Setup Guide

One-time steps to configure Firebase Authentication for Pustaka. Do this once per environment (production, staging).

---

## 1. Create a Firebase project

1. Go to [Firebase Console](https://console.firebase.google.com/) and click **Add project**
2. Name it (e.g. `pustaka-prod`)
3. Disable Google Analytics if you don't need it → **Create project**

---

## 2. Enable Google Sign-In

1. In the Firebase console, go to **Authentication → Sign-in method**
2. Click **Google** → toggle **Enable** → set a support email → **Save**

---

## 3. Add a web app

1. Go to **Project settings** (gear icon) → **Your apps** → click **</>** (Web)
2. Register the app (e.g. `pustaka-web`); skip Firebase Hosting
3. Copy the config object — you'll need these values for the `NEXT_PUBLIC_FIREBASE_*` env vars:

```
apiKey:            → NEXT_PUBLIC_FIREBASE_API_KEY
authDomain:        → NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
projectId:         → NEXT_PUBLIC_FIREBASE_PROJECT_ID
appId:             → NEXT_PUBLIC_FIREBASE_APP_ID
```

---

## 4. Add authorized domains

Firebase blocks sign-in from unrecognized domains.

1. Go to **Authentication → Settings → Authorized domains**
2. `localhost` is included by default (for local dev)
3. Add your production domain (e.g. `pustaka.id`) and any staging domain

---

## 5. Generate a service account key (for the backend)

1. Go to **Project settings → Service accounts**
2. Click **Generate new private key** → confirm → a JSON file downloads
3. Keep this file secret — never commit it to git

**Encode it for use as an env var:**

```bash
# Collapse to a single line (removes newlines)
cat path/to/serviceAccountKey.json | jq -c . > service_account_oneline.json
```

Copy the contents of `service_account_oneline.json` as the value of `FIREBASE_SERVICE_ACCOUNT_JSON` in your `.env` file.

---

## 6. Update `.env`

Fill in the new variables (see `.env.example` for the full list):

```dotenv
# Backend — service account JSON as a single-line string
FIREBASE_SERVICE_ACCOUNT_JSON={"type":"service_account","project_id":"..."}

# Frontends — from the Firebase web app config (build-time)
NEXT_PUBLIC_FIREBASE_API_KEY=AIza...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=pustaka-prod.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=pustaka-prod
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789:web:abc123
```

**Removed variables** (no longer needed):
- `GOOGLE_CLIENT_ID`
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID`

---

## Rotating the service account key

1. Generate a new key in Firebase console (step 5 above)
2. Update `FIREBASE_SERVICE_ACCOUNT_JSON` in your environment / secrets manager
3. Restart the backend
4. Delete the old key from Firebase console (**Project settings → Service accounts → Manage keys**)
