import React, { useState } from 'react'
import {
  LayoutDashboard, Clapperboard, Tv, Users, CreditCard, Settings,
  LogOut, Plus, Trash2, ArrowRight, ChevronLeft, Film, Crown, Eye, ArrowLeft,
  Pencil, Check, Search, Ticket, Shield, Send, Inbox,
} from 'lucide-react'
import { BrandLogo } from '../icons.jsx'
import { plans } from '../data.js'
import { firebaseEnabled } from '../firebase.js'
import { tmdbReady, searchTMDB, tmdbPatch } from '../lib/tmdb.js'
import { getStreamApi, saveStreamApi, searchStreams, resolveTitle, getSources, pickBestSource, absoluteUrl } from '../lib/streams.js'

const SECTIONS = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'movies', label: 'Movies', icon: Clapperboard },
  { key: 'series', label: 'TV Shows', icon: Tv },
  { key: 'users', label: 'Users', icon: Users },
  { key: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
  { key: 'requests', label: 'Requests', icon: Send },
  { key: 'settings', label: 'Settings', icon: Settings },
]

const FIELDS = [
  ['title', 'Title'], ['genre', 'Genre'], ['year', 'Year'], ['rating', 'Rating'],
  ['duration', 'Duration'], ['language', 'Language'], ['quality', 'Quality'],
  ['poster', 'Poster image URL'], ['backdrop', 'Backdrop image URL'],
  ['videoUrl', 'Web player URL (mp4 / HLS direct link)'],
  ['vlcUrl', 'VLC link (vlc://… or direct URL)'],
  ['mxUrl', 'MX Player link (direct URL)'],
]

const today = () => new Date().toISOString().slice(0, 10)

export default function Admin({
  movies, user, users, coupons, requests, form, setForm,
  onSaveTitle, onResetForm, onEdit, onRemove,
  onSaveUser, onRemoveUser, onSaveCoupon, onRemoveCoupon,
  onSaveRequest, onRemoveRequest,
  onExit, onSignOut, onOpen,
}) {
  const [section, setSection] = useState('dashboard')
  const [toggles, setToggles] = useState({ autoplay: true, notifications: true, maintenance: false })

  // TMDB import
  const [tmdbQ, setTmdbQ] = useState('')
  const [tmdbRes, setTmdbRes] = useState([])
  const [tmdbState, setTmdbState] = useState('') // '' | busy | empty | error

  // Stream API import (local backend)
  const [streamQ, setStreamQ] = useState('')
  const [streamRes, setStreamRes] = useState([])
  const [streamState, setStreamState] = useState('') // '' | busy | empty | error
  const [streamMsg, setStreamMsg] = useState('')
  const [apiUrl, setApiUrl] = useState(getStreamApi)
  const [apiMsg, setApiMsg] = useState('')

  // inline user editing
  const [editUid, setEditUid] = useState(null)
  const [ud, setUd] = useState(null)

  // coupon creation
  const [cp, setCp] = useState({ code: '', kind: 'percent', value: '', expires: '', maxUses: '100' })

  const movieList = movies.filter(m => m.type === 'Movie')
  const seriesList = movies.filter(m => m.type === 'Series')
  const premiumCount = users.filter(u => u.plan === 'Premium').length
  const adminCount = users.filter(u => u.isAdmin).length
  const activeCoupons = coupons.filter(c => c.active !== false).length
  const newRequests = requests.filter(r => r.status === 'new').length
  const editing = Boolean(form.id)
  const sectionType = section === 'series' ? 'Series' : 'Movie'
  const tmdbType = section === 'series' ? 'tv' : 'movie'

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const go = (key) => {
    setSection(key)
    if (key === 'movies' || key === 'series') {
      onResetForm(key === 'series' ? 'Series' : 'Movie')
      setTmdbRes([]); setTmdbQ(''); setTmdbState('')
      setStreamRes([]); setStreamQ(''); setStreamState(''); setStreamMsg('')
      setEditUid(null)
    }
  }

  // ---------- TMDB ----------
  const runSearch = async (e) => {
    e.preventDefault()
    if (!tmdbReady || !tmdbQ.trim()) return
    setTmdbState('busy')
    try {
      const r = await searchTMDB(tmdbQ, tmdbType)
      setTmdbRes(r)
      setTmdbState(r.length ? '' : 'empty')
    } catch {
      setTmdbState('error')
    }
  }

  const useResult = async (r) => {
    setTmdbState('busy')
    try {
      const patch = await tmdbPatch(r)
      setForm(f => ({ ...f, ...patch, type: r.kind === 'tv' ? 'Series' : 'Movie' }))
      setTmdbRes([]); setTmdbQ(''); setTmdbState('')
    } catch {
      setTmdbState('error')
    }
  }

  // ---------- Stream API ----------
  const runStreamSearch = async (e) => {
    e.preventDefault()
    if (!streamQ.trim()) return
    setStreamState('busy'); setStreamMsg('')
    try {
      const r = await searchStreams(streamQ, tmdbType)
      setStreamRes(r)
      setStreamState(r.length ? '' : 'empty')
    } catch {
      setStreamState('error')
    }
  }

  const useStreamResult = async (item) => {
    setStreamState('busy'); setStreamMsg('')
    try {
      const { sources, patch } = await resolveTitle(item, tmdbType)
      setForm(f => ({ ...f, ...patch, type: sectionType }))
      setStreamRes([]); setStreamQ('')
      setStreamState(sources.length ? '' : 'empty')
      setStreamMsg(sources.length
        ? `Loaded ${sources.length} stream source${sources.length > 1 ? 's' : ''} — click Save to add this title.`
        : 'Metadata loaded, but no streams were found right now — click Save anyway or retry later.')
    } catch {
      setStreamState('error')
    }
  }

  const refreshLinks = async () => {
    setStreamMsg('')
    const kind = form.kind || tmdbType
    let id = form.tmdbId
    if (!id && form.title) {
      setStreamState('busy')
      try {
        const found = await searchStreams(form.title, kind)
        const match = found.find(r => String(r.title).toLowerCase() === String(form.title).toLowerCase()) || found[0]
        if (match) id = match.id
      } catch { setStreamState('error'); return }
    }
    if (!id) { setStreamState('error'); setStreamMsg('No TMDB ID — search the Stream API below first.'); return }
    try {
      const sources = await getSources(id, kind)
      const best = pickBestSource(sources)
      if (!best) { setStreamMsg('No streams available right now.'); return }
      const url = absoluteUrl(best.url)
      setForm(f => ({ ...f, tmdbId: String(id), kind, videoUrl: url, vlcUrl: url, mxUrl: url }))
      setStreamState('')
      setStreamMsg(`Fresh link set from ${best.provider?.name || 'stream'} (${best.quality || 'Auto'}).`)
    } catch {
      setStreamState('error')
    }
  }

  // ---------- users ----------
  const startEditUser = (u) => { setEditUid(u.id); setUd({ ...u }) }
  const commitUser = () => { if (ud) onSaveUser(ud); setEditUid(null); setUd(null) }
  const setUdField = (k, v) => setUd(d => ({ ...d, [k]: v }))
  const toggleAdmin = (u) => {
    onSaveUser({ id: u.id, isAdmin: !u.isAdmin, role: !u.isAdmin ? 'admin' : 'user' })
  }
  const isSelf = (u) => (user?.email && u.email === user.email) || (user?.uid && String(u.id) === String(user.uid))

  // ---------- coupons ----------
  const addCoupon = (e) => {
    e.preventDefault()
    if (!cp.code.trim()) return
    onSaveCoupon({
      code: cp.code.trim().toUpperCase(),
      kind: cp.kind,
      value: Number(cp.value) || 0,
      expires: cp.expires || null,
      maxUses: Number(cp.maxUses) || null,
      uses: 0,
      active: true,
    })
    setCp({ code: '', kind: 'percent', value: '', expires: '', maxUses: '100' })
  }

  // ---------- premium ----------
  const givePremium = (u, e) => {
    const input = e.currentTarget.previousElementSibling
    const days = Math.max(1, Number(input?.value) || 30)
    const until = new Date(Date.now() + days * 86400000).toISOString().slice(0, 10)
    onSaveUser({ id: u.id, plan: 'Premium', status: 'Active', premiumUntil: until })
  }
  const removePremium = (u) => onSaveUser({ id: u.id, plan: 'Free', premiumUntil: null })

  // ---------- requests ----------
  const useRequest = (r) => {
    go('movies') // resets the form…
    setForm(f => ({ ...f, title: r.title, year: r.year ? Number(r.year) : f.year })) // …then pre-fills it
    onSaveRequest({ ...r, status: 'added' })
  }

  // ---------- pieces ----------
  const tmdbPanel = (
    <div className="panel">
      <div className="panel-head">
        <h3>Import from TMDB</h3>
        <span className="link">{tmdbReady ? 'Auto-fill metadata' : 'API key not set'}</span>
      </div>
      {tmdbReady ? (
        <>
          <form className="tmdb-bar" onSubmit={runSearch}>
            <input
              value={tmdbQ}
              onChange={e => setTmdbQ(e.target.value)}
              placeholder={`Search ${section === 'series' ? 'TV shows' : 'movies'} on TMDB…`}
              aria-label="TMDB search"
            />
            <button className="btn btn-primary" type="submit" disabled={tmdbState === 'busy'}>
              <Search size={16} /> Search
            </button>
          </form>
          {tmdbState === 'busy' && <p className="hint">Searching TMDB…</p>}
          {tmdbState === 'empty' && <p className="hint">No results — try another title.</p>}
          {tmdbState === 'error' && <p className="hint err">TMDB request failed — check your API key and network.</p>}
          <div className="tmdb-list">
            {tmdbRes.map(r => (
              <div className="tmdb-row" key={r.tmdbId}>
                {r.poster
                  ? <img src={r.poster} alt="" loading="lazy" />
                  : <span className="noimg"><Film size={16} /></span>}
                <span className="grow">
                  <b>{r.title}</b>
                  <small>{String(r.date || '').slice(0, 4) || '—'} · ★ {r.rating}</small>
                </span>
                <button className="btn btn-outline btn-sm" type="button" onClick={() => useResult(r)}>Use</button>
              </div>
            ))}
          </div>
        </>
      ) : (
        <p className="hint">
          Not configured yet — add <code>VITE_TMDB_API_KEY</code> (free key at themoviedb.org/settings/api)
          for local dev, or <code>VITE_TMDB_PROXY</code> pointing at <code>/api/tmdb</code> to keep the key
          on the server in production. Manual entry below works either way.
        </p>
      )}
    </div>
  )

  const streamPanel = (
    <div className="panel">
      <div className="panel-head">
        <h3>Import with stream links</h3>
        <span className="link">{getStreamApi()}</span>
      </div>
      <form className="tmdb-bar" onSubmit={runStreamSearch}>
        <input
          value={streamQ}
          onChange={e => setStreamQ(e.target.value)}
          placeholder={`Search ${section === 'series' ? 'TV shows' : 'movies'} for stream links…`}
          aria-label="Stream API search"
        />
        <button className="btn btn-primary" type="submit" disabled={streamState === 'busy'}>
          <Search size={16} /> Search
        </button>
      </form>
      {streamState === 'busy' && <p className="hint">Resolving stream sources…</p>}
      {streamState === 'error' && (
        <p className="hint err">Could not reach {getStreamApi()} — set a working stream backend URL in Settings.</p>
      )}
      {streamState === 'empty' && <p className="hint">No results or sources — try another title.</p>}
      {streamMsg && <p className="hint">{streamMsg}</p>}
      <div className="tmdb-list">
        {streamRes.map(r => (
          <div className="tmdb-row" key={r.id}>
            {r.poster
              ? <img src={r.poster} alt="" loading="lazy" />
              : <span className="noimg"><Film size={16} /></span>}
            <span className="grow">
              <b>{r.title}</b>
              <small>{String(r.year || '').slice(0, 4) || '—'} · ★ {r.rating}</small>
            </span>
            <button className="btn btn-outline btn-sm" type="button" onClick={() => useStreamResult(r)}>Use</button>
          </div>
        ))}
      </div>
    </div>
  )

  const addForm = (
    <div className="panel">
      <div className="panel-head">
        <h3>{editing ? `Edit “${form.title || 'title'}”` : section === 'series' ? 'Add a TV show' : 'Add a movie'}</h3>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button className="btn btn-outline btn-sm" type="button" onClick={refreshLinks} title="Fetch a fresh stream link from the local backend">
            Resolve stream link
          </button>
          {editing && <span className="link">editing</span>}
        </div>
      </div>
      <form className="form-grid" onSubmit={e => onSaveTitle(e, sectionType)}>
        {FIELDS.map(([k, label]) => (
          <label className="field" key={k}>
            {label}
            <input
              required={['title', 'genre', 'poster'].includes(k)}
              value={form[k] ?? ''}
              onChange={e => set(k, e.target.value)}
              placeholder={label}
              type={k === 'year' ? 'number' : 'text'}
            />
          </label>
        ))}
        <label className="field wide">
          Description
          <textarea value={form.description ?? ''} onChange={e => set('description', e.target.value)} placeholder="Description" />
        </label>
        <div className="wide btn-row">
          <button className="btn btn-primary" type="submit">
            {editing ? <><Check size={17} /> Save changes</> : <><Plus size={17} /> Add title</>}
          </button>
          {editing && (
            <button className="btn btn-outline" type="button" onClick={() => onResetForm(sectionType)}>Cancel</button>
          )}
        </div>
      </form>
    </div>
  )

  const manageList = list => (
    <div className="panel">
      <div className="panel-head">
        <h3>Manage titles</h3>
        <span className="link">{list.length} total</span>
      </div>
      {list.length === 0 && <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>Nothing here yet.</p>}
      {list.map(m => (
        <div className="manage-row" key={m.id}>
          <img src={m.poster} alt="" width={34} height={50} style={{ borderRadius: 5, objectFit: 'cover' }} loading="lazy" />
          <span className="grow">
            <b>{m.title}</b>
            <small style={{ display: 'block', color: 'var(--muted)' }}>
              {m.genre} · {m.year} · ★ {m.rating}
              {(m.vlcUrl || m.mxUrl) && <> · 🔗 {(m.videoUrl ? 'Web' : '')}{m.vlcUrl ? ' +VLC' : ''}{m.mxUrl ? ' +MX' : ''}</>}
            </small>
          </span>
          <button className="btn btn-outline btn-sm" onClick={() => { onEdit(m); setSection(m.type === 'Series' ? 'series' : 'movies') }} title="Edit"><Pencil size={15} /></button>
          <button className="btn btn-outline btn-sm" onClick={() => onOpen(m)} title="Preview"><Eye size={15} /></button>
          <button className="delete-btn" onClick={() => onRemove(m.id)} title="Delete"><Trash2 size={16} /></button>
        </div>
      ))}
    </div>
  )

  return (
    <div className="admin">
      <aside className="admin-side">
        <span className="brand-logo"><BrandLogo size={28} /></span>
        {SECTIONS.map(({ key, label, icon: Icon }) => (
          <button key={key} className={section === key ? 'active' : ''} onClick={() => go(key)}>
            <Icon size={18} /> {label}
          </button>
        ))}
        <span className="sep" />
        <button onClick={onExit}><ChevronLeft size={18} /> Back to app</button>
        <button onClick={onSignOut}><LogOut size={18} /> Log out</button>
      </aside>

      <main className="admin-main">
        <div className="admin-mobile-nav">
          {SECTIONS.map(({ key, label, icon: Icon }) => (
            <button key={key} className={section === key ? 'chip active' : 'chip'} onClick={() => go(key)}>
              <Icon size={14} style={{ verticalAlign: -2, marginRight: 6 }} />{label}
            </button>
          ))}
          <button className="chip" onClick={onExit}><ArrowLeft size={14} style={{ verticalAlign: -2, marginRight: 6 }} />App</button>
        </div>

        <div className="admin-head">
          <div>
            <h1>{SECTIONS.find(s => s.key === section)?.label}</h1>
            <div className="sub">
              {section === 'dashboard'
                ? `Welcome back${user ? `, ${user.name.split(' ')[0]}` : ''} — real numbers from this instance.`
                : firebaseEnabled
                  ? 'Cloud mode · changes sync to Firebase.'
                  : 'Local mode · changes are saved to this browser.'}
            </div>
          </div>
          {section === 'dashboard' && (
            <button className="btn btn-primary" onClick={() => go('movies')}>
              <Plus size={17} /> Add Movie
            </button>
          )}
        </div>

        {section === 'dashboard' && (
          <>
            <div className="stat-grid">
              <div className="stat blue">
                <span className="s-icon"><Film size={22} /></span>
                <small>Total Movies</small>
                <b>{movieList.length}</b>
              </div>
              <div className="stat green">
                <span className="s-icon"><Users size={22} /></span>
                <small>Total Users</small>
                <b>{users.length}</b>
              </div>
              <div className="stat orange">
                <span className="s-icon"><Crown size={22} /></span>
                <small>Premium Users</small>
                <b>{premiumCount}</b>
              </div>
              <div className="stat red">
                <span className="s-icon"><Tv size={22} /></span>
                <small>TV Shows</small>
                <b>{seriesList.length}</b>
              </div>
              <div className="stat purple">
                <span className="s-icon"><Ticket size={22} /></span>
                <small>Active Coupons</small>
                <b>{activeCoupons}</b>
              </div>
              <div className="stat blue">
                <span className="s-icon"><Shield size={22} /></span>
                <small>Admins</small>
                <b>{adminCount}</b>
              </div>
              <div className="stat red">
                <span className="s-icon"><Inbox size={22} /></span>
                <small>New Requests</small>
                <b>{newRequests}</b>
              </div>
            </div>

            <div className="panel">
              <div className="panel-head">
                <h3>Recent Movies</h3>
                <button className="link" onClick={() => go('movies')}>View All <ArrowRight size={13} style={{ verticalAlign: -2 }} /></button>
              </div>
              <div className="recent-row">
                {movies.slice(0, 6).map(m => (
                  <button className="recent-card" key={m.id} onClick={() => onOpen(m)}>
                    <span className="poster">
                      <img src={m.poster} alt={m.title} loading="lazy" />
                      <span className="grad" />
                      <span className="badge-rating">★ {m.rating}</span>
                    </span>
                    <b>{m.title}</b>
                    <small>{m.genre} · {m.year}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel">
              <div className="panel-head"><h3>Latest sign-ups</h3><span className="link">{users.length} accounts</span></div>
              <table className="table">
                <thead><tr><th>User</th><th>Plan</th><th>Status</th><th>Role</th><th>Joined</th></tr></thead>
                <tbody>
                  {users.slice(0, 5).map(u => (
                    <tr key={u.id ?? u.email}>
                      <td><b>{u.name}</b><br /><small style={{ color: 'var(--muted)' }}>{u.email}</small></td>
                      <td><span className={u.plan === 'Premium' || u.plan === 'Family' ? 'pill gold' : 'pill grey'}>{u.plan}</span></td>
                      <td><span className={u.status === 'Active' ? 'pill green' : 'pill red'}>{u.status}</span></td>
                      <td>{u.isAdmin ? <span className="pill gold">Admin</span> : <span className="pill grey">User</span>}</td>
                      <td style={{ color: 'var(--muted)' }}>{u.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {section === 'movies' && <>{streamPanel}{tmdbPanel}{addForm}{manageList(movieList)}</>}
        {section === 'series' && <>{streamPanel}{tmdbPanel}{addForm}{manageList(seriesList)}</>}

        {section === 'users' && (
          <div className="panel">
            <div className="panel-head"><h3>All users</h3><span className="link">{users.length} accounts</span></div>
            <table className="table">
              <thead>
                <tr><th>User</th><th>Plan</th><th>Status</th><th>Joined</th><th>Role</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.map(u => editUid === u.id ? (
                  <tr key={u.id ?? u.email} className="editing">
                    <td>
                      <input className="cell-input" value={ud?.name || ''} onChange={e => setUdField('name', e.target.value)} placeholder="Name" />
                      <input className="cell-input" value={ud?.email || ''} onChange={e => setUdField('email', e.target.value)} placeholder="Email" />
                    </td>
                    <td>
                      <select className="cell-input" value={ud?.plan || 'Free'} onChange={e => setUdField('plan', e.target.value)}>
                        <option>Free</option><option>Premium</option><option>Family</option>
                      </select>
                    </td>
                    <td>
                      <select className="cell-input" value={ud?.status || 'Active'} onChange={e => setUdField('status', e.target.value)}>
                        <option>Active</option><option>Trial</option><option>Blocked</option>
                      </select>
                    </td>
                    <td>
                      <input className="cell-input" type="date" value={ud?.premiumUntil || ''} onChange={e => setUdField('premiumUntil', e.target.value)} title="Premium until" />
                    </td>
                    <td>
                      <button
                        className={ud?.isAdmin ? 'pill gold clickable' : 'pill grey clickable'}
                        onClick={() => setUd(d => ({ ...d, isAdmin: !d.isAdmin, role: !d.isAdmin ? 'admin' : 'user' }))}
                        title="Toggle admin role"
                      >
                        {ud?.isAdmin ? 'Admin' : 'User'}
                      </button>
                    </td>
                    <td>
                      <span className="row-actions">
                        <button className="btn btn-primary btn-sm" onClick={commitUser} title="Save"><Check size={15} /></button>
                        <button className="btn btn-outline btn-sm" onClick={() => { setEditUid(null); setUd(null) }} title="Cancel">✕</button>
                      </span>
                    </td>
                  </tr>
                ) : (
                  <tr key={u.id ?? u.email}>
                    <td><b>{u.name}</b><br /><small style={{ color: 'var(--muted)' }}>{u.email}</small></td>
                    <td><span className={u.plan === 'Premium' || u.plan === 'Family' ? 'pill gold' : 'pill grey'}>{u.plan}</span></td>
                    <td><span className={u.status === 'Active' ? 'pill green' : 'pill red'}>{u.status}</span></td>
                    <td style={{ color: 'var(--muted)' }}>{u.joined}{u.premiumUntil ? <><br /><small>premium → {u.premiumUntil}</small></> : null}</td>
                    <td>{u.isAdmin ? <span className="pill gold">Admin</span> : <span className="pill grey">User</span>}</td>
                    <td>
                      <span className="row-actions">
                        <button className="btn btn-outline btn-sm" onClick={() => startEditUser(u)} title="Edit"><Pencil size={15} /></button>
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => toggleAdmin(u)}
                          title={u.isAdmin ? 'Remove admin' : 'Make admin'}
                        >
                          <Shield size={15} />
                        </button>
                        <button
                          className="delete-btn"
                          disabled={isSelf(u)}
                          title={isSelf(u) ? 'You cannot delete your own account' : 'Delete user'}
                          onClick={() => onRemoveUser(u.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 14 }}>
              Edit name, email, plan, status, premium dates and roles — or promote a user to admin with the shield button.
            </p>
          </div>
        )}

        {section === 'subscriptions' && (
          <>
            <div className="stat-grid">
              {plans.map(p => (
                <div className="panel" key={p.name} style={{ margin: 0 }}>
                  <div className="panel-head"><h3>{p.name}</h3><span className="pill gold">{p.price}</span></div>
                  <p style={{ color: 'var(--muted)', fontSize: 13, margin: '0 0 14px' }}>{p.perks}</p>
                  <b style={{ fontFamily: 'Oswald', fontSize: 26 }}>{users.filter(u => u.plan === p.name).length}</b>
                  <small style={{ display: 'block', color: 'var(--muted)', fontSize: 11.5, textTransform: 'uppercase', letterSpacing: 1 }}>subscribers</small>
                </div>
              ))}
            </div>

            <div className="panel">
              <div className="panel-head"><h3>Coupons</h3><span className="link">{coupons.length} total · {activeCoupons} active</span></div>
              <form className="coupon-bar" onSubmit={addCoupon}>
                <label className="field">Code
                  <input value={cp.code} onChange={e => setCp(c => ({ ...c, code: e.target.value }))} placeholder="WELCOME50" required />
                </label>
                <label className="field">Type
                  <select value={cp.kind} onChange={e => setCp(c => ({ ...c, kind: e.target.value }))}>
                    <option value="percent">% off</option>
                    <option value="flat">₹ off</option>
                  </select>
                </label>
                <label className="field">Value
                  <input type="number" min="1" value={cp.value} onChange={e => setCp(c => ({ ...c, value: e.target.value }))} placeholder="50" required />
                </label>
                <label className="field">Expires
                  <input type="date" value={cp.expires} onChange={e => setCp(c => ({ ...c, expires: e.target.value }))} />
                </label>
                <label className="field">Max uses
                  <input type="number" min="1" value={cp.maxUses} onChange={e => setCp(c => ({ ...c, maxUses: e.target.value }))} />
                </label>
                <div className="field coupon-submit">
                  <button className="btn btn-primary" type="submit"><Plus size={16} /> Create</button>
                </div>
              </form>

              {coupons.length === 0 && <p className="hint">No coupons yet — create one above.</p>}
              {coupons.map(c => (
                <div className="manage-row" key={c.id}>
                  <Ticket size={17} style={{ color: 'var(--red)' }} />
                  <span className="grow">
                    <b>{c.code}</b>
                    <small style={{ display: 'block', color: 'var(--muted)' }}>
                      {c.kind === 'flat' ? `₹${c.value}` : `${c.value}%`} off · expires {c.expires || 'never'} · {c.uses || 0}/{c.maxUses ?? '∞'} used
                    </small>
                  </span>
                  <button
                    className={c.active !== false ? 'switch on' : 'switch'}
                    role="switch"
                    aria-checked={c.active !== false}
                    aria-label={`Toggle ${c.code}`}
                    onClick={() => onSaveCoupon({ ...c, active: c.active === false })}
                    title="Active"
                  />
                  <button className="delete-btn" onClick={() => onRemoveCoupon(c.id)} title="Delete coupon"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>

            <div className="panel">
              <div className="panel-head"><h3>Premium &amp; days</h3><span className="link">{premiumCount} premium</span></div>
              <p className="hint">Give a user N days of premium (sets plan + expiry) or take premium away.</p>
              {users.map(u => (
                <div className="manage-row" key={u.id ?? u.email}>
                  <span className="grow">
                    <b>{u.name}</b>
                    <small style={{ display: 'block', color: 'var(--muted)' }}>
                      {u.plan}{u.premiumUntil ? ` · premium until ${u.premiumUntil}` : ' · no premium'}
                    </small>
                  </span>
                  <input className="cell-input days" type="number" min="1" defaultValue="30" aria-label={`Days for ${u.name}`} />
                  <button className="btn btn-primary btn-sm" onClick={e => givePremium(u, e)}>Give premium</button>
                  <button className="btn btn-outline btn-sm" onClick={() => removePremium(u)}>Remove</button>
                </div>
              ))}
            </div>
          </>
        )}

        {section === 'requests' && (
          <div className="panel">
            <div className="panel-head">
              <h3>Movie requests</h3>
              <span className="link">{requests.length} total · {newRequests} new</span>
            </div>
            {requests.length === 0 && (
              <p className="hint">No requests yet — users can send one from <b>Profile → Request a Movie</b>.</p>
            )}
            {requests.map(r => (
              <div className="manage-row" key={r.id}>
                <span className="grow">
                  <b>{r.title}{r.year ? ` (${r.year})` : ''}</b>
                  <small style={{ display: 'block', color: 'var(--muted)' }}>
                    {r.by ? `from ${r.by}` : ''}{r.email ? ` · ${r.email}` : ''}
                    {r.note ? ` · “${r.note}”` : ''} · {r.createdAt}
                  </small>
                </span>
                <span className={r.status === 'new' ? 'pill red' : 'pill green'}>
                  {r.status === 'new' ? 'New' : 'Handled'}
                </span>
                <button className="btn btn-outline btn-sm" onClick={() => useRequest(r)} title="Pre-fill the add form">
                  <Plus size={15} /> Add
                </button>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={() => onSaveRequest({ ...r, status: r.status === 'new' ? 'added' : 'new' })}
                  title="Toggle status"
                >
                  <Check size={15} />
                </button>
                <button className="delete-btn" onClick={() => onRemoveRequest(r.id)} title="Delete request">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {section === 'settings' && (
          <div className="panel">
            <div className="panel-head"><h3>Platform settings</h3></div>
            {[
              ['autoplay', 'Autoplay next episode', 'Start the next title automatically when a video ends.'],
              ['notifications', 'New release notifications', 'Push a notification when a title you follow drops.'],
              ['maintenance', 'Maintenance mode', 'Temporarily hide the public site while you publish changes.'],
            ].map(([key, title, desc]) => (
              <div className="settings-row" key={key}>
                <div><b>{title}</b><small>{desc}</small></div>
                <button
                  className={toggles[key] ? 'switch on' : 'switch'}
                  role="switch"
                  aria-checked={toggles[key]}
                  aria-label={title}
                  onClick={() => setToggles(t => ({ ...t, [key]: !t[key] }))}
                />
              </div>
            ))}
            <div className="settings-row" style={{ display: 'block', marginTop: 18 }}>
              <div><b>Stream backend URL</b><small>Public URL of the MediaMash backend. All viewers use this to resolve live links; saved for everyone when cloud mode is on.</small></div>
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <input value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="https://your-tunnel.trycloudflare.com" style={{ flex: 1 }} aria-label="Stream backend URL" />
                <button className="btn btn-primary btn-sm" onClick={async () => {
                  try { setApiMsg(`Saved: ${await saveStreamApi(apiUrl)}`) }
                  catch (err) { setApiMsg(err.message) }
                }}>Save</button>
              </div>
              {apiMsg && <small style={{ display: 'block', color: 'var(--muted)', marginTop: 6 }}>{apiMsg}</small>}
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 18 }}>
              This panel is only visible to admins{firebaseEnabled ? ' (Firebase role check on the client — enforce roles in your security rules too)' : ' (local mode: the signed-in browser owner)'}.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}
