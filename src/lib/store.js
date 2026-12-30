// Users & coupons persistence.
// Local mode: localStorage (seeded with the demo accounts).
// Cloud mode: Firestore collections `users` and `coupons`.
// Every cloud failure falls back silently to local state.

import { demoUsers } from '../data.js'
import { firebaseEnabled } from '../firebase.js'
import { getFs } from './cloud.js'

const USERS_KEY = 'sf-users'
const COUPONS_KEY = 'sf-coupons'

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)) } catch { /* ignore */ } }

const warn = (what, err) => console.warn(`[SuperFilx] ${what} failed:`, err?.message || err)

/** Demo accounts used to seed the local user list. */
export const seedUsers = () => demoUsers.map((u, i) => ({
  id: `demo-${i + 1}`,
  ...u,
  isAdmin: false,
  premiumUntil: u.plan === 'Premium' ? '2026-12-31' : null,
}))

export const readUsers = () => read(USERS_KEY, seedUsers())
export const readCoupons = () => read(COUPONS_KEY, [])

const upsert = (list, rec) => {
  const i = list.findIndex(x => String(x.id) === String(rec.id) || (rec.email && x.email === rec.email))
  if (i === -1) return [...list, rec]
  const next = [...list]
  next[i] = { ...next[i], ...rec }
  return next
}

/** Add or patch a user record in a list (matched by id, then email). */
export const mergeUser = upsert

// ---------- users ----------

/** Load the user list. Returns an array, or null when the cloud is unavailable. */
export async function loadUsers() {
  if (!firebaseEnabled) return readUsers()
  const ctx = await getFs()
  if (!ctx) return null
  try {
    const snap = await ctx.fs.getDocs(ctx.fs.collection(ctx.db, 'users'))
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  } catch (err) {
    warn('loadUsers', err)
    return null
  }
}

/** Create or patch a user (never touches other fields thanks to merge). */
export async function saveUser(rec) {
  const local = upsert(readUsers(), rec)
  write(USERS_KEY, local)
  if (!firebaseEnabled) return true
  const ctx = await getFs()
  if (!ctx) return false
  try {
    const id = String(rec.id ?? rec.email)
    await ctx.fs.setDoc(ctx.fs.doc(ctx.db, 'users', id), { ...rec, updatedAt: ctx.fs.serverTimestamp() }, { merge: true })
    return true
  } catch (err) {
    warn('saveUser', err)
    return false
  }
}

/** Delete a user everywhere we can. */
export async function deleteUser(id) {
  write(USERS_KEY, readUsers().filter(u => String(u.id) !== String(id)))
  if (!firebaseEnabled) return true
  const ctx = await getFs()
  if (!ctx) return false
  try {
    await ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, 'users', String(id)))
    return true
  } catch (err) {
    warn('deleteUser', err)
    return false
  }
}

// ---------- coupons ----------

export async function loadCoupons() {
  if (!firebaseEnabled) return readCoupons()
  const ctx = await getFs()
  if (!ctx) return null
  try {
    const snap = await ctx.fs.getDocs(ctx.fs.collection(ctx.db, 'coupons'))
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  } catch (err) {
    warn('loadCoupons', err)
    return null
  }
}

export async function saveCoupon(rec) {
  const withId = { ...rec, id: rec.id ?? `c-${Date.now()}` }
  write(COUPONS_KEY, upsert(readCoupons(), withId))
  if (!firebaseEnabled) return true
  const ctx = await getFs()
  if (!ctx) return false
  try {
    await ctx.fs.setDoc(ctx.fs.doc(ctx.db, 'coupons', String(withId.id)), withId, { merge: true })
    return true
  } catch (err) {
    warn('saveCoupon', err)
    return false
  }
}

export async function deleteCoupon(id) {
  write(COUPONS_KEY, readCoupons().filter(c => String(c.id) !== String(id)))
  if (!firebaseEnabled) return true
  const ctx = await getFs()
  if (!ctx) return false
  try {
    await ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, 'coupons', String(id)))
    return true
  } catch (err) {
    warn('deleteCoupon', err)
    return false
  }
}

// ---------- movie requests ----------

export const readRequests = () => read('sf-requests', [])

export async function loadRequests() {
  if (!firebaseEnabled) return readRequests()
  const ctx = await getFs()
  if (!ctx) return null
  try {
    const snap = await ctx.fs.getDocs(ctx.fs.collection(ctx.db, 'requests'))
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  } catch (err) {
    warn('loadRequests', err)
    return null
  }
}

export async function saveRequest(rec) {
  write('sf-requests', upsert(readRequests(), rec))
  if (!firebaseEnabled) return true
  const ctx = await getFs()
  if (!ctx) return false
  try {
    await ctx.fs.setDoc(ctx.fs.doc(ctx.db, 'requests', String(rec.id)), rec, { merge: true })
    return true
  } catch (err) {
    warn('saveRequest', err)
    return false
  }
}

export async function deleteRequest(id) {
  write('sf-requests', readRequests().filter(r => String(r.id) !== String(id)))
  if (!firebaseEnabled) return true
  const ctx = await getFs()
  if (!ctx) return false
  try {
    await ctx.fs.deleteDoc(ctx.fs.doc(ctx.db, 'requests', String(id)))
    return true
  } catch (err) {
    warn('deleteRequest', err)
    return false
  }
}
