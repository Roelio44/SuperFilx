import React, { useEffect, useState } from 'react'
import { X, Play, Plus, Check, Star, MonitorPlay, Tv2, Smartphone } from 'lucide-react'
import PosterCard from './PosterCard.jsx'
import { openExternal } from '../lib/players.js'

const initials = name => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()

export default function DetailModal({ movie, movies, watchlist, onClose, onToggle, onPlay, onSelect }) {
  const [tab, setTab] = useState('Details')

  useEffect(() => {
    const onKey = e => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const similar = movies.filter(m => m.id !== movie.id && (m.genre === movie.genre || m.type === movie.type)).slice(0, 6)
  const inList = watchlist.includes(movie.id)

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={movie.title} onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>

        <div
          className="detail-hero"
          style={{ backgroundImage: `url("${movie.backdrop || movie.poster}")` }}
        />

        <div className="detail-body">
          <p className="eyebrow" style={{ marginBottom: 8 }}>SuperFilx · {movie.type}</p>
          <h2>{movie.title}</h2>

          <div className="meta">
            <span className="match">Top pick</span>
            <span>{movie.year}</span>
            <span>{movie.duration}</span>
            <span className="chip-hd">{movie.quality}</span>
            <span>{movie.language}</span>
            <span className="rating"><Star size={13} fill="currentColor" /> {movie.rating} / 10</span>
          </div>

          <p className="synopsis">{movie.description}</p>

          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => onPlay(movie)}>
              <Play size={18} fill="currentColor" /> Play Now
            </button>
            <button className="btn btn-outline" onClick={() => onToggle(movie.id)}>
              {inList ? <Check size={18} /> : <Plus size={18} />} {inList ? 'In My List' : 'My List'}
            </button>
          </div>

          {(movie.videoUrl || movie.vlcUrl || movie.mxUrl) && (
            <div className="ext-row">
              <small>Open with</small>
              {movie.vlcUrl && (
                <button className="btn btn-outline btn-sm" onClick={() => openExternal('vlc', movie.vlcUrl)}>
                  <Tv2 size={15} /> VLC
                </button>
              )}
              {movie.mxUrl && (
                <button className="btn btn-outline btn-sm" onClick={() => openExternal('mx', movie.mxUrl)}>
                  <Smartphone size={15} /> MX Player
                </button>
              )}
              <button className="btn btn-outline btn-sm" onClick={() => openExternal('web', movie.videoUrl)}>
                <MonitorPlay size={15} /> Web Player
              </button>
            </div>
          )}

          <div className="tabs">
            {['Details', 'Cast', 'Similar'].map(t => (
              <button key={t} className={tab === t ? 'tab active' : 'tab'} onClick={() => setTab(t)}>{t}</button>
            ))}
          </div>

          {tab === 'Details' && (
            <>
              <div className="fact-grid">
                <div className="fact"><small>Genre</small><b>{movie.genre}</b></div>
                <div className="fact"><small>Released</small><b>{movie.year}</b></div>
                <div className="fact"><small>Runtime</small><b>{movie.duration}</b></div>
                <div className="fact"><small>Language</small><b>{movie.language}</b></div>
                <div className="fact"><small>Quality</small><b>{movie.quality}</b></div>
                <div className="fact"><small>Rating</small><b>★ {movie.rating} / 10</b></div>
              </div>
              <p className="synopsis" style={{ marginTop: 22 }}>{movie.description}</p>
            </>
          )}

          {tab === 'Cast' && (
            <div className="cast-row">
              {(movie.cast || []).map(name => (
                <div className="cast-person" key={name}>
                  <div className="pic">{initials(name)}</div>
                  <b>{name}</b>
                  <small>Cast</small>
                </div>
              ))}
              {(!movie.cast || !movie.cast.length) && <p className="synopsis">Cast information coming soon.</p>}
            </div>
          )}

          {tab === 'Similar' && (
            <div className="movie-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))' }}>
              {similar.map(m => (
                <PosterCard
                  key={m.id} movie={m} inList={watchlist.includes(m.id)}
                  onOpen={onSelect || onClose} onToggle={onToggle}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
