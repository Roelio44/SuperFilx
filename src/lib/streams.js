const env = (typeof import.meta !== 'undefined' && import.meta.env) || {}

const DEFAULT_API = String(env.VITE_STREAM_API || 'http://localhost:3099').replace(/\/+$/, '')
const validUrl = (v) => /^https?:\/\//i.test(String(v || '').trim())

let api = DEFAULT_API
try {
  const saved = localStorage.getItem('sf-stream-api')
  if (validUrl(saved)) api = saved.replace(/\/+$/, '')
} catch {}

export const getStreamApi = () => api
export function setStreamApi(url) {
  if (!validUrl(url)) return false
  api = String(url).trim().replace(/\/+$/, '')
  try { localStorage.setItem('sf-stream-api', api) } catch {}
  return true
}

export async function loadStreamApi() {
  try {
    const { getFs } = await import('./cloud.js')
    const ctx = await getFs()
    if (ctx) {
      const snap = await ctx.fs.getDoc(ctx.fs.doc(ctx.db, 'meta', 'stream'))
      const url = snap.data()?.url
      if (validUrl(url)) { setStreamApi(url); return api }
    }
  } catch {}
  return api
}

export async function saveStreamApi(url) {
  if (!validUrl(url)) throw new Error('Enter a full http:// or https:// URL')
  setStreamApi(url)
  try {
    const { getFs } = await import('./cloud.js')
    const ctx = await getFs()
    if (ctx) await ctx.fs.setDoc(ctx.fs.doc(ctx.db, 'meta', 'stream'), { url: api }, { merge: true })
  } catch {}
  return api
}

const get = async (path, timeout = 30000) => {
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), timeout)
  try {
    const res = await fetch(`${getStreamApi()}${path}`, { signal: ctrl.signal })
    if (!res.ok) {
      let msg = `Stream API ${res.status}`
      try {
        const body = await res.json()
        if (body?.error?.message) msg = body.error.message
      } catch {}
      throw new Error(msg)
    }
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

export async function searchStreams(query, type = 'movie') {
  if (!query.trim()) return []
  const data = await get(`/api/search?q=${encodeURIComponent(query.trim())}`, 20000)
  return (data.items || []).filter(i => i.type === type || (type === 'tv' && i.type === 'series'))
}

export async function titleDetail(tmdbId, kind = 'movie') {
  const path = kind === 'tv' ? `/api/series/${tmdbId}` : `/api/movie/${tmdbId}`
  return get(path, 20000)
}

export async function getSources(tmdbId, kind = 'movie', season = 1, episode = 1) {
  const path = kind === 'tv'
    ? `/v1/tv/${tmdbId}/seasons/${season}/episodes/${episode}`
    : `/v1/movies/${tmdbId}`
  const data = await get(path, 150000)
  return data.sources || []
}

export const absoluteUrl = (url) => /^https?:\/\//i.test(url) ? url : `${getStreamApi()}${url}`

export function pickBestSource(sources = []) {
  if (!sources.length) return null
  const score = (s) => {
    const q = String(s.quality || '')
    let n = /1080|hd/i.test(q) ? 30 : /720/i.test(q) ? 20 : 10
    if (/english|en\b/i.test(String(s.provider?.name || '') + ' ' + q)) n += 20
    if (s.type === 'hls') n += 5
    return n
  }
  return [...sources].sort((a, b) => score(b) - score(a))[0]
}

export function streamPatch(item, detail, sources) {
  const best = pickBestSource(sources)
  const url = best ? absoluteUrl(best.url) : ''
  const genres = Array.isArray(detail?.genres) ? detail.genres : []
  const runtime = detail?.runtime
  return {
    tmdbId: String(item.id),
    kind: item.type === 'tv' ? 'tv' : 'movie',
    title: detail?.title || item.title || '',
    genre: genres.slice(0, 2).join(', ') || 'Action',
    year: detail?.year || item.year || new Date().getFullYear(),
    rating: String(detail?.rating ?? item.rating ?? '7.5'),
    duration: runtime ? `${runtime}m` : (item.type === 'tv' ? '1 Season' : ''),
    language: 'English',
    quality: best?.quality && best.quality !== 'Auto' ? best.quality : 'HD',
    poster: detail?.poster || item.poster || '',
    backdrop: detail?.backdrop || item.backdrop || '',
    description: detail?.description || '',
    videoUrl: url,
    vlcUrl: url,
    mxUrl: url,
  }
}

export async function resolveTitle(item, kind = 'movie', season = 1, episode = 1) {
  const [detail, sources] = await Promise.all([
    titleDetail(item.id, kind).catch(() => null),
    getSources(item.id, kind, season, episode),
  ])
  return { detail, sources, patch: streamPatch(item, detail, sources) }
}
