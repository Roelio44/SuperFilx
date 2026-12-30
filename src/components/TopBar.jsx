import React from 'react'
import { Search, Bell, Menu, X, Home, Clapperboard, Tv, ListVideo, User, Settings, Shield, LogOut } from 'lucide-react'
import { BrandLogo } from '../icons.jsx'

const NAV = ['Home', 'Movies', 'Series', 'My List']
const BOTTOM = [
  { name: 'Home', icon: Home },
  { name: 'Movies', icon: Clapperboard },
  { name: 'Series', icon: Tv },
  { name: 'My List', icon: ListVideo },
  { name: 'Profile', icon: User },
]

export default function TopBar({
  view, nav, query, setQuery, user, isAdmin, menuOpen, setMenuOpen,
  mobileSearch, setMobileSearch, onSignIn, onSignOut,
}) {
  return (
    <>
      <header className="topbar">
        <button className="brand-logo" onClick={() => nav('Home')} aria-label="SuperFilx home" style={{ background: 'none', padding: 0 }}>
          <BrandLogo size={30} />
        </button>

        <nav className="nav">
          {NAV.map(n => (
            <button key={n} className={view === n ? 'nav-link active' : 'nav-link'} onClick={() => nav(n)}>{n}</button>
          ))}
        </nav>

        <div className="top-actions">
          <div className={mobileSearch ? 'searchbox mobile-open' : 'searchbox'}>
            <Search size={17} />
            <input
              value={query}
              onChange={e => { if (e.target.value && view === 'Profile') nav('Home'); setQuery(e.target.value) }}
              placeholder="Search titles, genres..."
              aria-label="Search"
            />
            {mobileSearch && (
              <button onClick={() => { setMobileSearch(false); setQuery('') }} aria-label="Close search"><X size={16} /></button>
            )}
          </div>

          <button className="icon-btn mobile-search-toggle" aria-label="Search" onClick={() => setMobileSearch(v => !v)}>
            <Search size={18} />
          </button>

          <button className="icon-btn" aria-label="Notifications" title="Notifications">
            <Bell size={18} /><span className="dot" />
          </button>

          <button
            className="avatar-btn"
            onClick={() => user ? setMenuOpen(v => !v) : onSignIn()}
            title="Account"
          >
            <span className="av">{user ? user.name.slice(0, 1).toUpperCase() : <User size={16} />}</span>
            <span className="name">{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </button>
        </div>

        {menuOpen && user && (
          <div className="menu-pop">
            <div className="head">
              <b>{user.name}</b>
              <small>{user.email}</small>
            </div>
            <button onClick={() => nav('Profile')}><User size={16} /> My Profile</button>
            <button onClick={() => nav('My List')}><ListVideo size={16} /> My List</button>
            {isAdmin && <button onClick={() => nav('Admin')}><Shield size={16} /> Admin Dashboard</button>}
            <button onClick={() => nav('Profile')}><Settings size={16} /> Account Settings</button>
            <button className="danger" onClick={onSignOut}><LogOut size={16} /> Log Out</button>
          </div>
        )}
      </header>

      <nav className="bottom-nav">
        {BOTTOM.map(({ name, icon: Icon }) => (
          <button key={name} className={view === name ? 'active' : ''} onClick={() => nav(name)}>
            <Icon size={19} />
            {name === 'Series' ? 'TV Shows' : name}
          </button>
        ))}
      </nav>
    </>
  )
}
