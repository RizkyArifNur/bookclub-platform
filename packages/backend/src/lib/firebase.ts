import { initializeApp, cert, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'

function getFirebaseAuth() {
  if (!getApps().length) {
    initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON!)) })
  }
  return getAuth()
}

export const firebaseAuth = {
  verifyIdToken: (token: string) => getFirebaseAuth().verifyIdToken(token),
}
