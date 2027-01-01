import React, { useEffect, useMemo, useRef, useState } from 'react'
import Hls from 'hls.js'
import {
  ChevronLeft, Play, Pause, Volume2, VolumeX, Maximize,
  Settings, ListVideo, Check, Plus, Film, SkipForward, Tv2, Smartphone, RefreshCw,
} from 'lucide-react'
import { openExternal } from '../lib/players.js'
import { getStreamApi, getSources, absoluteUrl, pickBestSource } from '../lib/streams.js'

const fmt = (s) => {
  if (!isFinite(s) || s < 0) s = 0
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = Math.floor(s % 60)
  const mm = h ? String(m).padStart(2, '0') : String(m)
  return `${h ? h + ':' : ''}${mm}:${String(sec).padStart(2, '0')}`
}

const isHlsUrl = (url) => {
  if (!url) return false
  let decoded = url
  try { decoded = decodeURIComponent(url) } catch {}
  return /\.m3u8(\?|$)/i.test(decoded) || url.includes('/v1/proxy')
}

export default function Player({ movie, movies, watchlist, onClose, onSwitch, onToggle }) {
  const videoRef = useRef(null)
  const boxRef = useRef(null)
  const hlsRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [current, setCurrent] = useState(0)
  const [duration, setDuration] = useState(0)
  const [muted, setMuted] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [autoplay, setAutoplay] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sf-autoplay')) ?? true } catch { return true }
  })
  const [failed, setFailed] = useState(false)
  const [sources, setSources] = useState([])
  const [sourceIdx, setSourceIdx] = useState(0)
  const [resolving, setResolving] = useState(false)
  const [resolveMsg, setResolveMsg] = useState('')
  const [season, setSeason] = useState(1)
  const [episode, setEpisode] = useState(1)

  const upNext = useMemo(() => {
    const others = movies.filter(m => m.id !== movie.id)
    const sameGenre = others.filter(m => m.genre === movie.genre)
    return [...sameGenre, ...others.filter(m => m.genre !== movie.genre)].slice(0, 3)
  }, [movies, movie])

  useEffect(() => {
    setCurrent(0); setDuration(0); setFailed(false); setSettingsOpen(false)
    setSources([]); setSourceIdx(0); setResolveMsg('')
  }, [movie.id])

  useEffect(() => {
    localStorage.setItem('sf-autoplay', JSON.stringify(autoplay))
  }, [autoplay])

  useEffect(() => {
    const onKey = e => {
      if (e.key === 'Escape' && !settingsOpen) onClose()
      if (e.key === ' ' && !['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
        e.preventDefault(); togglePlay()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const activeSource = sources[sourceIdx] || null
  const activeUrl = activeSource ? absoluteUrl(activeSource.url) : movie.videoUrl
  const canResolve = Boolean(movie.tmdbId)

  useEffect(() => {
    const v = videoRef.current
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null }
    if (!v || !activeUrl) return
    setFailed(false)
    v.playbackRate = speed

    if (isHlsUrl(activeUrl) && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true })
      hlsRef.current = hls
      hls.loadSource(activeUrl)
      hls.attachMedia(v)
      hls.on(Hls.Events.ERROR, (_e, data) => { if (data.fatal) setFailed(true) })
      hls.on(Hls.Events.MANIFEST_PARSED, () => { v.play().catch(() => {}) })
    } else {
      v.src = activeUrl
      v.play().catch(() => {})
    }
    return () => {
      if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null }
    }
  }, [activeUrl, movie.id])

  const resolve = async () => {
    if (!canResolve || resolving) return
    setResolving(true); setResolveMsg('')
    try {
      const kind = movie.kind || (movie.type === 'Series' ? 'tv' : 'movie')
      const list = await getSources(movie.tmdbId, kind, season, episode)
      if (!list.length) { setResolveMsg('No streams available right now — try again later.'); return }
      const best = pickBestSource(list)
      setSources(list)
      setSourceIdx(Math.max(0, list.indexOf(best)))
    } catch (err) {
      setResolveMsg(`Could not reach ${getStreamApi()} — is the stream backend running?`)
    } finally {
      setResolving(false)
    }
  }

  const togglePlay = () => {
    const v = videoRef.current
    if (!v || failed) return
    if (v.paused) { v.play().catch(() => setFailed(true)); setPlaying(true) }
    else { v.pause(); setPlaying(false) }
  }

  const seek = (e) => {
    const v = videoRef.current
    if (!v || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
    v.currentTime = ratio * duration
    setCurrent(v.currentTime)
  }

  const changeSpeed = (val) => {
    setSpeed(val)
    if (videoRef.current) videoRef.current.playbackRate = val
    setSettingsOpen(false)
  }

  const fullscreen = () => {
    const el = boxRef.current
    if (!el) return
    if (document.fullscreenElement) document.exitFullscreen()
    else el.requestFullscreen?.()
  }

  const onEnded = () => {
    setPlaying(false)
    if (autoplay && upNext.length) onSwitch(upNext[0])
  }

  const pct = duration ? (current / duration) * 100 : 0
  const inList = watchlist.includes(movie.id)
  const hasVideo = Boolean(activeUrl) && !failed

  return (
    <div className="player-overlay">
      <div className="player-top">
        <button className="icon-btn" onClick={onClose} aria-label="Back"><ChevronLeft size={20} /></button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3>{movie.title}</h3>
          <div className="sub">{movie.year} · {movie.genre} · {movie.duration} · {movie.quality}</div>
        </div>
        {(movie.vlcUrl || movie.mxUrl) && (
          <span className="ext-row" style={{ margin: 0 }}>
            {movie.vlcUrl && (
              <button className="btn btn-outline btn-sm" onClick={() => openExternal('vlc', movie.vlcUrl)} title="Open in VLC">
                <Tv2 size={15} /> VLC
              </button>
            )}
            {movie.mxUrl && (
              <button className="btn btn-outline btn-sm" onClick={() => openExternal('mx', movie.mxUrl)} title="Open in MX Player">
                <Smartphone size={15} /> MX Player
              </button>
            )}
          </span>
        )}
        <button className={inList ? 'btn btn-primary btn-sm' : 'btn btn-outline btn-sm'} onClick={() => onToggle(movie.id)}>
          {inList ? <Check size={16} /> : <Plus size={16} />} My List
        </button>
      </div>

      {canResolve && (
        <div className="stream-bar" style={{ padding: '8px 20px', display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
          <button className="btn btn-primary btn-sm" onClick={resolve} disabled={resolving}>
            <RefreshCw size={14} /> {resolving ? 'Resolving…' : sources.length ? 'Refresh link' : 'Resolve stream'}
          </button>
          {movie.kind === 'tv' || movie.type === 'Series' ? (
            <span style={{ display: 'inline-flex', gap: 4, alignItems: 'center' }}>
              <input type="number" min="1" value={season} onChange={e => setSeason(Math.max(1, Number(e.target.value) || 1))} style={{ width: 52 }} aria-label="Season" />
              <input type="number" min="1" value={episode} onChange={e => setEpisode(Math.max(1, Number(e.target.value) || 1))} style={{ width: 52 }} aria-label="Episode" />
            </span>
          ) : null}
          {sources.length > 0 && (
            <select
              value={sourceIdx}
              onChange={e => setSourceIdx(Number(e.target.value))}
              aria-label="Stream source"
              style={{ maxWidth: 260 }}
            >
              {sources.map((s, i) => (
                <option key={i} value={i}>
                  {s.provider?.name || 'Source'} · {s.quality || 'Auto'}{s.type ? ` (${s.type})` : ''}
                </option>
              ))}
            </select>
          )}
          {resolveMsg && <small style={{ color: 'var(--muted)' }}>{resolveMsg}</small>}
        </div>
      )}

      <div className="player-stage">
        <div className="video-box" ref={boxRef}>
          {hasVideo ? (
            <>
              <video
                ref={videoRef}
                playsInline
                autoPlay
                muted={muted}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={e => setCurrent(e.target.currentTime)}
                onLoadedMetadata={e => setDuration(e.target.duration)}
                onEnded={onEnded}
                onError={() => setFailed(true)}
                onClick={togglePlay}
              />
              <div className="controls">
                <div className="scrub" onClick={seek}>
                  <div className="fill" style={{ width: `${pct}%` }} />
                  <div className="knob" style={{ left: `${pct}%` }} />
                </div>
                <div className="ctrl-row">
                  <button onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
                    {playing ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" />}
                  </button>
                  <button onClick={() => { const v = videoRef.current; if (v) v.currentTime = Math.max(0, v.currentTime - 10) }} aria-label="Back 10s">
                    <SkipForward size={17} style={{ transform: 'rotate(180deg)' }} />
                  </button>
                  <span>{fmt(current)} / {fmt(duration)}</span>
                  <button onClick={() => setMuted(m => !m)} aria-label={muted ? 'Unmute' : 'Mute'}>
                    {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                  </button>
                  <span className="spacer" />
                  <button onClick={() => setSettingsOpen(o => !o)} aria-label="Settings"><Settings size={18} /></button>
                  <button onClick={fullscreen} aria-label="Fullscreen"><Maximize size={18} /></button>
                </div>
                {settingsOpen && (
                  <div className="speed-menu">
                    {[0.5, 1, 1.25, 1.5, 2].map(s => (
                      <button key={s} className={speed === s ? 'on' : ''} onClick={() => changeSpeed(s)}>
                        {s === 1 ? 'Normal' : `${s}×`} speed
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="player-placeholder">
              <Film size={34} />
              <b>{failed ? 'This preview could not be loaded' : 'Video source not added'}</b>
              <span>
                {failed
                  ? 'Check the video URL in Admin, or tap Resolve stream to fetch a fresh link.'
                  : canResolve
                    ? 'Tap Resolve stream to fetch a live link, or add a video URL in Admin.'
                    : 'Add a licensed video URL for this title in the Admin dashboard. A public sample clip plays here by default.'}
              </span>
            </div>
          )}
        </div>

        <div>
          <div className="upnext-head">
            <h4>Up Next</h4>
            <label className="autoplay">
              Autoplay
              <button
                className={autoplay ? 'switch on' : 'switch'}
                onClick={() => setAutoplay(a => !a)}
                aria-label="Toggle autoplay"
                role="switch"
                aria-checked={autoplay}
              />
            </label>
          </div>
          <div className="upnext">
            {upNext.map(m => (
              <button key={m.id} className="next-card" onClick={() => onSwitch(m)}>
                <span className="thumb">
                  <img src={m.backdrop || m.poster} alt="" loading="lazy" />
                  <span className="mini-play"><Play size={22} fill="currentColor" /></span>
                </span>
                <span>
                  <b>{m.title}</b>
                  <small>{m.genre} · {m.year} · ★ {m.rating}</small>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="upnext-head">
            <h4><ListVideo size={17} style={{ verticalAlign: -3, marginRight: 8 }} />More like this</h4>
          </div>
          <div className="upnext">
            {movies.filter(m => m.id !== movie.id && m.genre !== movie.genre).slice(0, 3).map(m => (
              <button key={m.id} className="next-card" onClick={() => onSwitch(m)}>
                <span className="thumb">
                  <img src={m.backdrop || m.poster} alt="" loading="lazy" />
                  <span className="mini-play"><Play size={22} fill="currentColor" /></span>
                </span>
                <span>
                  <b>{m.title}</b>
                  <small>{m.genre} · {m.year} · ★ {m.rating}</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
