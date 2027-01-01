import React, { useEffect, useMemo, useRef, useState } from 'react'
import { starterMovies, genreList } from './data'
import { watchAuth, signInEmail, signUpEmail, signInGoogle, signInLocal, signOutUser, firebaseEnabled } from './lib/auth.js'
import { fetchProfile, saveWatchlist, fetchTitles, pushTitle, removeTitle as cloudRemoveTitle, mergeLocalTitles } from './lib/cloud.js'
import { loadStreamApi } from './lib/streams.js'
import { readUsers, readCoupons, loadUsers, saveUser, deleteUser, loadCoupons, saveCoupon, deleteCoupon, mergeUser, readRequests, loadRequests, saveRequest, deleteRequest } from './lib/store.js'
import TopBar from './components/TopBar.jsx'
import Onboarding from './components/Onboarding.jsx'
import Home from './components/Home.jsx'
import Catalog from './components/Catalog.jsx'
import Profile from './components/Profile.jsx'
import Admin from './components/Admin.jsx'
import DetailModal from './components/DetailModal.jsx'
import Player from './components/Player.jsx'
import SignIn from './components/SignIn.jsx'
import Legal from './components/Legal.jsx'
import RequestModal from './components/RequestModal.jsx'

const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback } }
const save = (key, value) => localStorage.setItem(key, JSON.stringify(value))

const emptyForm = () => ({
  title: '', type: 'Movie', genre: 'Action', year: new Date().getFullYear(),
  rating: '7.5', duration: '1h 40m', language: 'Hindi', quality: 'HD',
  description: '', poster: '', backdrop: '', videoUrl: '', vlcUrl: '', mxUrl: '',
  tmdbId: '', kind: 'movie',
})

export default function App() {
  const [booted, setBooted] = useState(() => read('sf-booted', false))
  const [user, setUser] = useState(() => read('sf-user', null))
  const [movies, setMovies] = useState(() => read('sf-movies', starterMovies))
  const [watchlist, setWatchlist] = useState(() => read('sf-watchlist', []))
  const [users, setUsers] = useState(() => readUsers())
  const [coupons, setCoupons] = useState(() => readCoupons())
  const [requests, setRequests] = useState(() => readRequests())
  const [showRequest, setShowRequest] = useState(false)

  const isAdmin = Boolean(user?.isAdmin)

  const [view, setView] = useState('Home')
  const [query, setQuery] = useState('')
  const [genre, setGenre] = useState('All')
  const [selected, setSelected] = useState(null)
  const [playing, setPlaying] = useState(null)
  const [showSignIn, setShowSignIn] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileSearch, setMobileSearch] = useState(false)
  const [form, setForm] = useState(emptyForm())
  const [pending, setPending] = useState(null) // { action: 'open'|'watch', movie } while guests hit the auth wall

  const moviesRef = useRef(movies)
  moviesRef.current = movies
  const usersRef = useRef(users)
  usersRef.current = users

  // ---- auth: Firebase when configured, localStorage demo otherwise ----
  useEffect(() => watchAuth(u => setUser(u)), [])
  useEffect(() => { loadStreamApi() }, [])

  // ---- admin panel is admins only ----
  useEffect(() => { if (view === 'Admin' && !isAdmin) setView('Profile') }, [view, isAdmin])

  // ---- cloud sync: pull profile, role, users, coupons + catalogue ----
  useEffect(() => {
    if (!firebaseEnabled || !user?.uid) return
    let alive = true
    ;(async () => {
      const [profile, cloudTitles, cloudUsers, cloudCoupons, cloudRequests] = await Promise.all([
        fetchProfile(user.uid), fetchTitles(), loadUsers(), loadCoupons(), loadRequests(),
      ])
      if (!alive) return
      if (Array.isArray(profile?.watchlist)) {
        setWatchlist(profile.watchlist)
        save('sf-watchlist', profile.watchlist)
      }

      // role: the first account in an empty users collection becomes admin
      const list = Array.isArray(cloudUsers) ? cloudUsers : null
      const isFirst = list !== null && list.length === 0
      const admin = profile?.role === 'admin' || isFirst
      const me = {
        id: user.uid,
        name: profile?.name || user.name,
        email: profile?.email || user.email,
        plan: profile?.plan || 'Free',
        status: profile?.status || 'Active',
        joined: profile?.joined || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        isAdmin: admin,
        premiumUntil: profile?.premiumUntil || null,
      }
      if (admin) me.role = 'admin'
      if (admin !== Boolean(user.isAdmin) || me.name !== user.name) {
        const mergedUser = { ...user, name: me.name, isAdmin: admin, premium: me.plan === 'Premium' }
        setUser(mergedUser); save('sf-user', mergedUser)
      }
      if (list !== null) {
        const nextUsers = [...list.filter(x => String(x.id) !== String(me.id) && x.email !== me.email), me]
        setUsers(nextUsers); save('sf-users', nextUsers)
        await saveUser(me) // upsert into Firestore (+ local mirror)
      }
      if (Array.isArray(cloudCoupons)) {
        setCoupons(cloudCoupons); save('sf-coupons', cloudCoupons)
      }
      if (Array.isArray(cloudRequests)) {
        setRequests(cloudRequests); save('sf-requests', cloudRequests)
      }

      if (Array.isArray(cloudTitles) && cloudTitles.length) {
        await mergeLocalTitles(moviesRef.current, cloudTitles)
        const localOnly = moviesRef.current.filter(
          l => !cloudTitles.some(c => String(c.id) === String(l.id)))
        const merged = [...cloudTitles, ...localOnly]
        if (!alive) return
        setMovies(merged)
        save('sf-movies', merged)
      }
    })()
    return () => { alive = false }
  }, [user?.uid])


  const featured = movies.find(m => m.featured) || movies[0]
  const trending = movies.filter(m => m.trending).slice(0, 6)
  const myList = movies.filter(m => watchlist.includes(m.id))

  useEffect(() => { window.scrollTo({ top: 0 }) }, [view])

  const nav = (name) => {
    setView(name); setMenuOpen(false); setMobileSearch(false)
    if (name === 'Home') { setQuery(''); setGenre('All') }
    if (name === 'Movies' || name === 'Series' || name === 'My List') setQuery('')
  }

  const toggleList = (id) => {
    const next = watchlist.includes(id) ? watchlist.filter(x => x !== id) : [...watchlist, id]
    setWatchlist(next); save('sf-watchlist', next)
    if (firebaseEnabled && user?.uid) saveWatchlist(user.uid, next)
  }

  // ---- auth wall: guests can browse, but opening or watching a title
  //      raises the sign-in modal and resumes the action afterwards ----
  const openTitle = (m) => {
    if (!user) { setPending({ action: 'open', movie: m }); setShowSignIn(true); return }
    setSelected(m)
  }

  const startWatch = (m) => {
    if (!user) { setPending({ action: 'watch', movie: m }); setShowSignIn(true); return }
    setSelected(null)
    setPlaying(m)
  }

  const handleAuth = async (payload) => {
    try {
      let next
      if (payload.provider === 'google') next = await signInGoogle()
      else if (payload.mode === 'signup' && firebaseEnabled) next = await signUpEmail(payload)
      else if (firebaseEnabled && payload.provider === 'email') next = await signInEmail(payload)
      else next = await signInLocal({ name: payload.name, email: payload.email })

      if (!firebaseEnabled) {
        // Local mode: the browser owner owns this instance → they are the admin.
        const rec = {
          id: next.email || 'local-user',
          name: next.name, email: next.email, plan: 'Premium', status: 'Active',
          joined: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          isAdmin: true, premiumUntil: null,
        }
        const list = mergeUser(usersRef.current, rec)
        setUsers(list); save('sf-users', list); await saveUser(rec)
        next = { ...next, isAdmin: true }
      }
      setUser(next); save('sf-user', next); setShowSignIn(false)
      // resume what the guest was trying to do (open or watch a title)
      if (pending) {
        const p = pending
        setPending(null)
        const m = moviesRef.current.find(x => String(x.id) === String(p.movie.id)) || p.movie
        if (p.action === 'watch') { setSelected(null); setPlaying(m) }
        else setSelected(m)
      }
      return { ok: true }
    } catch (err) {
      return { ok: false, error: err?.message || 'Sign-in failed. Please try again.' }
    }
  }

  const signOut = async () => {
    await signOutUser()
    setUser(null); save('sf-user', null); setMenuOpen(false); setView('Home'); setBooted(false)
    save('sf-booted', false)
  }

  // ---- titles: add + edit (admin) ----
  const saveTitle = async (e, type) => {
    e.preventDefault()
    const id = form.id ?? Date.now()
    const prev = movies.find(m => String(m.id) === String(id))
    const title = { ...(prev || {}), ...form, id, type: type || form.type, year: Number(form.year) }
    const next = prev ? movies.map(m => (String(m.id) === String(id) ? title : m)) : [...movies, title]
    setMovies(next); save('sf-movies', next); setForm(emptyForm())
    if (firebaseEnabled && user?.uid) await pushTitle(title)
  }

  const editTitle = (m) => setForm({ ...emptyForm(), ...m })

  const removeTitle = async (id) => {
    const next = movies.filter(m => m.id !== id)
    setMovies(next); save('sf-movies', next)
    setSelected(s => (s && s.id === id ? null : s))
    setPlaying(p => (p && p.id === id ? null : p))
    setWatchlist(w => { const n = w.filter(x => x !== id); save('sf-watchlist', n); return n })
    if (firebaseEnabled && user?.uid) await cloudRemoveTitle(id)
  }

  // ---- users (admin) ----
  const saveUserRecord = async (rec) => {
    const list = mergeUser(usersRef.current, rec)
    setUsers(list); save('sf-users', list)
    await saveUser(rec)
  }

  const removeUserRecord = async (id) => {
    const list = usersRef.current.filter(u => String(u.id) !== String(id))
    setUsers(list); save('sf-users', list)
    await deleteUser(id)
  }

  // ---- coupons (admin) ----
  const saveCouponRecord = async (rec) => {
    const withId = { ...rec, id: rec.id ?? `c-${Date.now()}` }
    const i = coupons.findIndex(c => c.id === withId.id)
    const list = i === -1 ? [...coupons, withId] : coupons.map(c => (c.id === withId.id ? withId : c))
    setCoupons(list); save('sf-coupons', list)
    await saveCoupon(withId)
  }

  const removeCouponRecord = async (id) => {
    const list = coupons.filter(c => c.id !== id)
    setCoupons(list); save('sf-coupons', list)
    await deleteCoupon(id)
  }

  // ---- movie requests (users send, admin reviews) ----
  const sendRequest = async ({ title, year, note }) => {
    if (!user) { setShowSignIn(true); return { ok: false, error: 'Sign in to send a request.' } }
    if (!title.trim()) return { ok: false, error: 'Please enter the movie or show name.' }
    const rec = {
      id: `r-${Date.now()}`,
      title: title.trim(),
      year: year || '',
      note: note || '',
      by: user.name || '',
      email: user.email || '',
      status: 'new',
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setRequests(prev => { const next = [...prev, rec]; save('sf-requests', next); return next })
    await saveRequest(rec)
    return { ok: true }
  }

  const updateRequestRecord = async (rec) => {
    setRequests(prev => {
      const next = prev.map(r => (r.id === rec.id ? { ...r, ...rec } : r))
      save('sf-requests', next); return next
    })
    await saveRequest(rec)
  }

  const removeRequestRecord = async (id) => {
    setRequests(prev => { const next = prev.filter(r => r.id !== id); save('sf-requests', next); return next })
    await deleteRequest(id)
  }

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return movies.filter(m =>
      m.title.toLowerCase().includes(q) ||
      m.genre.toLowerCase().includes(q) ||
      m.type.toLowerCase().includes(q))
  }, [movies, query])

  if (!booted) {
    return (
      <Onboarding
        movies={movies}
        onGetStarted={() => { setBooted(true); save('sf-booted', true); if (!user) setShowSignIn(true) }}
        onSignIn={() => { setBooted(true); save('sf-booted', true); setShowSignIn(true) }}
      />
    )
  }

  if (view === 'Admin' && isAdmin) {
    return (
      <>
        <Admin
          movies={movies} user={user} users={users} coupons={coupons} requests={requests}
          form={form} setForm={setForm}
          onSaveTitle={saveTitle} onResetForm={(type = 'Movie') => setForm({ ...emptyForm(), type })}
          onEdit={editTitle} onRemove={removeTitle}
          onSaveUser={saveUserRecord} onRemoveUser={removeUserRecord}
          onSaveCoupon={saveCouponRecord} onRemoveCoupon={removeCouponRecord}
          onSaveRequest={updateRequestRecord} onRemoveRequest={removeRequestRecord}
          onExit={() => nav('Profile')}
          onSignOut={signOut}
          onOpen={openTitle}
        />
        {selected && (
          <DetailModal
            movie={selected} movies={movies} watchlist={watchlist}
            onClose={() => setSelected(null)}
            onSelect={openTitle}
            onToggle={toggleList}
            onPlay={startWatch}
          />
        )}
      </>
    )
  }

  return (
    <div className="app has-bottomnav">
      <TopBar
        view={view} nav={nav} query={query} setQuery={setQuery}
        user={user} isAdmin={isAdmin} menuOpen={menuOpen} setMenuOpen={setMenuOpen}
        mobileSearch={mobileSearch} setMobileSearch={setMobileSearch}
        onSignIn={() => setShowSignIn(true)}
        onSignOut={signOut}
      />

      {view === 'Home' && (
        <Home
          featured={featured} trending={trending} movies={movies}
          watchlist={watchlist} signedIn={Boolean(user)} onOpen={openTitle} onToggle={toggleList}
          onGenre={(g) => { setGenre(g); nav('Movies'); setGenre(g) }}
          query={query} results={searchResults}
        />
      )}

      {(view === 'Movies' || view === 'Series' || view === 'My List') && (
        <Catalog
          view={view}
          movies={movies}
          watchlist={watchlist}
          query={query}
          genre={genre} setGenre={setGenre}
          genres={['All', ...genreList.filter(g => movies.some(m => m.genre === g))]}
          onOpen={openTitle} onToggle={toggleList}
          onClear={() => { setQuery(''); setGenre('All') }}
        />
      )}

      {view === 'Profile' && (
        <Profile
          user={user} movies={movies} watchlist={watchlist}
          isAdmin={isAdmin}
          nav={nav}
          onSignIn={() => setShowSignIn(true)}
          onSignOut={signOut}
          onAdmin={() => nav('Admin')}
          onOpen={openTitle}
          onRequest={() => { if (!user) { setShowSignIn(true); return } setShowRequest(true) }}
        />
      )}

      {(view === 'Privacy' || view === 'Terms') && <Legal page={view} nav={nav} />}

      <footer>
        <div className="f-brand">
          <div>
            <strong className="wordmark" style={{ fontSize: 21 }}>SUPER<span>FLIX</span></strong>
            <p>Discover your next favourite story.</p>
          </div>
          <nav className="footer-links">
            <button onClick={() => nav('Privacy')}>Privacy Policy</button>
            <button onClick={() => nav('Terms')}>Terms of Service</button>
          </nav>
        </div>
        <small>Demo streaming interface · Use content you own or are licensed to stream. · Sync: {firebaseEnabled ? 'Firebase' : 'Local storage'}</small>
        <small style={{ opacity: 0.7 }}>This product uses the TMDB API but is not endorsed or certified by TMDB.</small>
      </footer>

      {selected && (
        <DetailModal
          movie={selected} movies={movies} watchlist={watchlist}
          onClose={() => setSelected(null)}
          onSelect={openTitle}
          onToggle={toggleList}
          onPlay={startWatch}
        />
      )}

      {playing && (
        <Player
          movie={playing} movies={movies} watchlist={watchlist}
          onClose={() => setPlaying(null)}
          onSwitch={(m) => setPlaying(m)}
          onToggle={toggleList}
        />
      )}

      {showRequest && (
        <RequestModal user={user} onClose={() => setShowRequest(false)} onSubmit={sendRequest} />
      )}

      {showSignIn && (
        <SignIn
          reason={pending ? (pending.action === 'watch' ? 'Sign in to start watching this title.' : 'Sign in to open this title.') : ''}
          onClose={() => { setShowSignIn(false); setPending(null) }}
          onSubmit={handleAuth}
        />
      )}
    </div>
  )
}
