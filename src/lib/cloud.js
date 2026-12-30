// Firestore data layer. Every call degrades to a no-op (and logs) when Firebase
// is not configured or a request fails, so the app never breaks without the cloud.
// The Firestore SDK is imported dynamically so local mode never loads it.

import { getFirebase, firebaseEnabled } from '../firebase.js'
import { starterMovies } from '../data.js'

let fsMod = null
/** Load the firebase/firestore module on demand (cloud mode only). */
const fsApi = async () => (fsMod ??= await import('firebase/firestore'))

const fail = (what, err) => console.warn(`[SuperFilx] ${what} skipped:`, err?.message || err)

/** Shared handles: { db, fs } or null when the cloud is unavailable. */
const ready = async (uid) => {
  if (!firebaseEnabled || !uid) return null
  return getFs()
}

/** Firestore context for data-layer modules (null when local mode). */
export async function getFs() {
  if (!firebaseEnabled) return null
  const [f, fs] = await Promise.all([getFirebase(), fsApi()])
  return f?.db ? { db: f.db, fs } : null
}

/** Read the signed-in user's profile (watchlist + account info). */
export async function fetchProfile(uid) {
  const ctx = await ready(uid)
  if (!ctx) return null
  try {
    const { db, fs } = ctx
    const snap = await fs.getDoc(fs.doc(db, 'users', uid))
    return snap.exists() ? snap.data() : null
  } catch (err) {
    fail('fetchProfile', err)
    return null
  }
}

/** Create or patch the signed-in user's profile. */
export async function saveProfile(uid, patch) {
  const ctx = await ready(uid)
  if (!ctx) return false
  try {
    const { db, fs } = ctx
    await fs.setDoc(fs.doc(db, 'users', uid), { ...patch, updatedAt: fs.serverTimestamp() }, { merge: true })
    return true
  } catch (err) {
    fail('saveProfile', err)
    return false
  }
}

/** Persist the watchlist for a user. */
export async function saveWatchlist(uid, list) {
  return saveProfile(uid, { watchlist: list })
}

/**
 * Load the shared catalogue, seeding it with the demo titles the first time.
 * Returns an array, or null when the cloud is unavailable.
 */
export async function fetchTitles() {
  const ctx = await ready('any')
  if (!ctx) return null
  try {
    const { db, fs } = ctx
    const titleDoc = id => fs.doc(db, 'titles', String(id))
    const metaRef = fs.doc(db, 'meta', 'catalog')
    const meta = await fs.getDoc(metaRef)
    if (!meta.exists() || !meta.data()?.seeded) {
      const batch = fs.writeBatch(db)
      starterMovies.forEach(t => batch.set(titleDoc(t.id), { ...t }))
      batch.set(metaRef, { seeded: true, at: fs.serverTimestamp() }, { merge: true })
      await batch.commit()
    }
    const snap = await fs.getDocs(fs.collection(db, 'titles'))
    const list = snap.docs.map(d => ({ id: Number(d.id), ...d.data() }))
    return list.length ? list : null
  } catch (err) {
    fail('fetchTitles', err)
    return null
  }
}

/** Write one title (admin "Add title"). */
export async function pushTitle(title, uid = 'any') {
  const ctx = await ready(uid)
  if (!ctx) return false
  try {
    const { db, fs } = ctx
    await fs.setDoc(fs.doc(db, 'titles', String(title.id)), { ...title, updatedAt: fs.serverTimestamp() }, { merge: true })
    return true
  } catch (err) {
    fail('pushTitle', err)
    return false
  }
}

/** Remove one title (admin delete). */
export async function removeTitle(id, uid = 'any') {
  const ctx = await ready(uid)
  if (!ctx) return false
  try {
    const { db, fs } = ctx
    await fs.deleteDoc(fs.doc(db, 'titles', String(id)))
    return true
  } catch (err) {
    fail('removeTitle', err)
    return false
  }
}

/**
 * Push titles that exist locally but not in the cloud (e.g. added while signed
 * out). Cloud titles are never deleted here.
 * @returns {Promise<number>} how many titles were uploaded
 */
export async function mergeLocalTitles(local, cloud) {
  if (!Array.isArray(local)) return 0
  const have = new Set((cloud || []).map(t => String(t.id)))
  const missing = local.filter(t => !have.has(String(t.id)))
  let pushed = 0
  for (const t of missing) {
    if (await pushTitle(t)) pushed += 1
  }
  return pushed
}
