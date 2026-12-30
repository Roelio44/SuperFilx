// Firebase bootstrap — config-ready with a local fallback.
//
// Drop your web app credentials into a .env file (see .env.example) and the app
// switches to cloud auth + Firestore automatically. With no config it runs fully
// local on localStorage, exactly as before.
//
// The Firebase SDK is loaded dynamically only when credentials exist, so the
// local-mode bundle never downloads it.

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {}

const config = {
  apiKey: env.VITE_FIREBASE_API_KEY || '',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: env.VITE_FIREBASE_APP_ID || '',
}

/** True when real Firebase credentials are present. */
export const firebaseEnabled = Boolean(config.apiKey && config.projectId)

/** Human-readable mode label for the UI. */
export const backendMode = firebaseEnabled ? 'Firebase' : 'Local'

let pending = null
const ref = { app: null, auth: null, db: null, googleProvider: null }

/**
 * Initialise Firebase once and share the handles.
 * Resolves to null when unconfigured or initialisation fails.
 * @returns {Promise<{app: any, auth: any, db: any, googleProvider: any}|null>}
 */
export function getFirebase() {
  if (!firebaseEnabled) return Promise.resolve(null)
  if (!pending) {
    pending = (async () => {
      const [{ initializeApp }, { getAuth, GoogleAuthProvider }, { getFirestore }] = await Promise.all([
        import('firebase/app'),
        import('firebase/auth'),
        import('firebase/firestore'),
      ])
      ref.app = initializeApp(config)
      ref.auth = getAuth(ref.app)
      ref.db = getFirestore(ref.app)
      ref.googleProvider = new GoogleAuthProvider()
      return ref
    })().catch((err) => {
      console.warn('[SuperFilx] Firebase failed to initialise, falling back to local storage.', err)
      pending = null
      return null
    })
  }
  return pending
}
