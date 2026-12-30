import React from 'react'
import {
  ListVideo, Download, Settings, CreditCard, LifeBuoy, LogOut,
  ChevronRight, Shield, Crown, Play, Send,
} from 'lucide-react'
import { CrownBadge } from '../icons.jsx'

export default function Profile({ user, movies, watchlist, isAdmin, nav, onSignIn, onSignOut, onAdmin, onOpen, onRequest }) {
  const name = user?.name || 'Guest'
  const recent = movies.filter(m => watchlist.includes(m.id)).slice(0, 4)
  const saved = user ?? { email: 'Not signed in' }

  const stats = [
    { value: watchlist.length, label: 'My List' },
    { value: user?.premium ? 'Premium' : 'Free', label: 'Plan' },
    { value: movies.length, label: 'Catalogue' },
  ]

  return (
    <main className="content">
      <div className="profile-wrap">
        <div className="profile-card">
          <div className="big-av">{name.slice(0, 1).toUpperCase()}</div>
          <h2>{name}</h2>
          <span className="premium-badge">
            <CrownBadge size={14} />
            {user?.premium ? 'Premium Member' : 'Free Member'}
          </span>
          <p style={{ color: 'var(--muted)', fontSize: 13, margin: '8px 0 0', position: 'relative' }}>{saved.email}</p>

          <div className="profile-stats">
            {stats.map(s => (
              <div key={s.label}><b>{s.value}</b><small>{s.label}</small></div>
            ))}
          </div>
        </div>

        <div className="menu-list">
          <button onClick={() => nav('My List')}>
            <ListVideo size={18} /> My List <span className="chev"><ChevronRight size={17} /></span>
          </button>
          <button onClick={() => onOpen(movies[0])}>
            <Play size={18} /> Continue Watching <span className="chev"><ChevronRight size={17} /></span>
          </button>
          <button onClick={() => alert('Downloads are available in the Android app.')}>
            <Download size={18} /> Downloads <span className="chev"><ChevronRight size={17} /></span>
          </button>
          <button onClick={onSignIn}>
            <Settings size={18} /> Account Settings <span className="chev"><ChevronRight size={17} /></span>
          </button>
          <button onClick={() => alert('Subscription plans: Free, Premium ₹199/mo, Family ₹349/mo.')}>
            <CreditCard size={18} /> Subscription <span className="chev"><ChevronRight size={17} /></span>
          </button>
          <button onClick={() => alert('Help & Support: support@superfilx.demo')}>
            <LifeBuoy size={18} /> Help &amp; Support <span className="chev"><ChevronRight size={17} /></span>
          </button>
          <button onClick={onRequest}>
            <Send size={18} /> Request a Movie <span className="chev"><ChevronRight size={17} /></span>
          </button>
          {isAdmin && (
            <button onClick={onAdmin}>
              <Shield size={18} /> Admin Dashboard <span className="chev"><ChevronRight size={17} /></span>
            </button>
          )}
          <button className="danger" onClick={onSignOut}>
            <LogOut size={18} /> Log Out
          </button>
        </div>

        <div className="upsell">
          <Crown size={30} color="#ffc400" />
          <div className="u-txt">
            <b><CrownBadge size={16} /> SuperFilx Premium</b>
            <p>Enjoy an ad-free experience, 4K + HDR streaming and downloads on 4 devices.</p>
          </div>
          <button className="btn btn-gold" onClick={() => alert('Payments are not wired up in this demo.')}>Upgrade Now</button>
        </div>

        {recent.length > 0 && (
          <>
            <div className="section-head" style={{ marginTop: 34 }}>
              <div>
                <p className="kicker">Jump back in</p>
                <h2>Saved for later</h2>
              </div>
            </div>
            <div className="movie-grid">
              {recent.map(m => (
                <article className="movie-card" key={m.id}>
                  <button className="poster" onClick={() => onOpen(m)}>
                    <img src={m.poster} alt={m.title} loading="lazy" />
                    <span className="grad" />
                    <span className="badge-rating">★ {m.rating}</span>
                    <span className="play-fab"><Play size={22} fill="currentColor" /></span>
                  </button>
                  <div className="card-info">
                    <div className="txt"><h3>{m.title}</h3><p>{m.year} · {m.genre}</p></div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  )
}
