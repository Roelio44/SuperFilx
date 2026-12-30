// Auth layer: Firebase Auth when configured, otherwise the local demo account
// that shipped with the starter (name + email in localStorage).
//
// The Firebase auth SDK is imported dynamically so local mode never loads it.

import { getFirebase, firebaseEnabled } from '../firebase.js'

const LOCAL_KEY = 'sf-user'
const LOCAL_EVENT = 'sf-auth'

let authMod = null
/** Load the firebase/auth module on demand (cloud mode only). */
const authApi = async () => (authMod ??= await import('firebase/auth'))

const readLocal = () => {
  try { return JSON.parse(localStorage.getItem(LOCAL_KEY)) ?? null } catch { return null }
}

const writeLocal = (user) => {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(user))
  window.dispatchEvent(new Event(LOCAL_EVENT))
}

const mapUser = (u) => ({
  uid: u.uid,
  name: u.displayName || (u.email || '').split('@')[0] || 'Movie Fan',
  email: u.email || '',
  premium: true,
})

/**
 * Subscribe to auth changes. Returns an unsubscribe function.
 * Cloud mode: Firebase auth state (SDK loaded on demand). Local mode:
 * localStorage + a custom event.
 */
export function watchAuth(onChange) {
  if (!firebaseEnabled) {
    const emit = () => onChange(readLocal())
    emit()
    window.addEventListener(LOCAL_EVENT, emit)
    return () => window.removeEventListener(LOCAL_EVENT, emit)
  }
  let stop = () => {}
  let cancelled = false
  Promise.all([getFirebase(), authApi()]).then(([f, api]) => {
    if (cancelled) return
    if (f?.auth) stop = api.onAuthStateChanged(f.auth, u => onChange(u ? mapUser(u) : null))
    else onChange(readLocal()) // init failed → local fallback
  })
  return () => { cancelled = true; stop() }
}

/** Local demo sign-in (also used as the fallback when Firebase is unconfigured). */
export async function signInLocal({ name, email }) {
  const user = { name: (name || '').trim() || 'Movie Fan', email: (email || '').trim(), premium: true }
  writeLocal(user)
  return user
}

const friendly = (err) => {
  const code = String(err?.code || '')
  if (code.includes('invalid-credential') || code.includes('wrong-password')) return 'Incorrect email or password.'
  if (code.includes('user-not-found')) return 'No account found for that email.'
  if (code.includes('email-already-in-use')) return 'An account already exists for that email.'
  if (code.includes('invalid-email')) return 'That email address does not look valid.'
  if (code.includes('weak-password')) return 'Password must be at least 6 characters.'
  if (code.includes('popup-closed-by-user')) return 'Sign-in was cancelled.'
  if (code.includes('network-request-failed')) return 'Network error — check your connection.'
  return err?.message || 'Sign-in failed. Please try again.'
}

/** Email + password sign-in. Falls back to local when unconfigured. */
export async function signInEmail({ email, password }) {
  const f = await getFirebase()
  if (!f?.auth) return signInLocal({ email })
  try {
    const { signInWithEmailAndPassword } = await authApi()
    const cred = await signInWithEmailAndPassword(f.auth, email, password)
    return mapUser(cred.user)
  } catch (err) {
    throw new Error(friendly(err))
  }
}

/** Email + password account creation. */
export async function signUpEmail({ name, email, password }) {
  const f = await getFirebase()
  if (!f?.auth) return signInLocal({ name, email })
  try {
    const { createUserWithEmailAndPassword, updateProfile } = await authApi()
    const cred = await createUserWithEmailAndPassword(f.auth, email, password)
    if (name?.trim()) await updateProfile(cred.user, { displayName: name.trim() })
    return mapUser(cred.user)
  } catch (err) {
    throw new Error(friendly(err))
  }
}

/** Google popup sign-in; local demo account when unconfigured. */
export async function signInGoogle() {
  const f = await getFirebase()
  if (!f?.auth) return signInLocal({ name: 'Movie Fan', email: 'you@example.com' })
  try {
    const { signInWithPopup } = await authApi()
    const cred = await signInWithPopup(f.auth, f.googleProvider)
    return mapUser(cred.user)
  } catch (err) {
    throw new Error(friendly(err))
  }
}

/** Sign out of Firebase, or clear the local demo account. */
export async function signOutUser() {
  const f = await getFirebase()
  if (f?.auth) {
    try {
      const { signOut } = await authApi()
      await signOut(f.auth)
    } catch (err) {
      console.warn('[SuperFilx] signOut failed:', err?.message || err)
    }
  } else {
    writeLocal(null)
  }
}

export { firebaseEnabled }
