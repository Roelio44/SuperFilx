// TMDB import for the admin panel.
// Set VITE_TMDB_API_KEY in .env to enable (get a free key at https://www.themoviedb.org/settings/api).
// For production prefer VITE_TMDB_PROXY (see api/tmdb.js) so the key never ships
// to the browser — the proxy path is used automatically when set.

const env = (typeof import.meta !== 'undefined' && import.meta.env) || {}

export const tmdbKey = env.VITE_TMDB_API_KEY || ''
export const tmdbProxy = String(env.VITE_TMDB_PROXY || '').replace(/\/+$/, '')
export const tmdbReady = Boolean(tmdbKey || tmdbProxy)

const API = 'https://api.themoviedb.org/3'
const IMG = 'https://image.tmdb.org/t/p'

// TMDB genre ids → the genres used by the app.
const MOVIE_GENRES = {
  28: 'Action', 12: 'Action', 16: 'Comedy', 35: 'Comedy', 18: 'Drama', 80: 'Thriller',
  53: 'Thriller', 878: 'Sci-Fi', 9648: 'Mystery', 99: 'Documentary', 14: 'Sci-Fi',
  27: 'Thriller', 36: 'Drama', 53: 'Thriller', 10749: 'Drama', 37: 'Action',
}
const TV_GENRES = {
  10759: 'Action', 16: 'Comedy', 35: 'Comedy', 18: 'Drama', 80: 'Thriller', 9648: 'Mystery',
  878: 'Sci-Fi', 99: 'Documentary', 10751: 'Drama', 10765: 'Sci-Fi', 10762: 'Comedy',
  10763: 'Thriller', 10764: 'Thriller', 10766: 'Drama', 10767: 'Drama',
}

const LANGS = {
  en: 'English', hi: 'Hindi', ta: 'Tamil', te: 'Telugu', kn: 'Kannada', ml: 'Malayalam',
  bn: 'Bengali', mr: 'Marathi', pa: 'Punjabi', fr: 'French', es: 'Spanish', de: 'German',
  it: 'Italian', pt: 'Portuguese', ja: 'Japanese', ko: 'Korean', zh: 'Chinese',
  ru: 'Russian', ar: 'Arabic', tr: 'Turkish', nl: 'Dutch',
}

const fmtRuntime = mins => (!mins ? '' : mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`)

const pickGenre = (ids, map) => {
  for (const id of ids || []) if (map[id]) return map[id]
  return 'Drama'
}

const get = async (path, params = {}) => {
  let url
  if (tmdbProxy) {
    // server proxy holds the real key (relative paths like /api/tmdb work too)
    url = new URL(tmdbProxy, (typeof window !== 'undefined' && window.location.origin) || undefined)
    url.searchParams.set('path', path)
  } else {
    if (!tmdbKey) throw new Error('TMDB is not configured')
    url = new URL(`${API}${path}`)
    url.searchParams.set('api_key', tmdbKey)
  }
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  const res = await fetch(url)
  if (!res.ok) throw new Error(`TMDB ${res.status}`)
  return res.json()
}

/** Search TMDB. type: 'movie' | 'tv'. Returns a mapped result list. */
export async function searchTMDB(query, type = 'movie') {
  if (!tmdbReady || !query.trim()) return []
  const data = await get(`/search/${type}`, { query: query.trim(), include_adult: 'false' })
  return (data.results || []).slice(0, 8).map(r => ({
    tmdbId: r.id,
    kind: type,
    title: type === 'tv' ? r.name : r.title,
    date: type === 'tv' ? r.first_air_date : r.release_date,
    rating: Number(r.vote_average || 0).toFixed(1),
    poster: r.poster_path ? `${IMG}/w342${r.poster_path}` : '',
    backdrop: r.backdrop_path ? `${IMG}/w780${r.backdrop_path}` : '',
    overview: r.overview || '',
    genreIds: r.genre_ids || [],
    lang: r.original_language || 'en',
  }))
}

/**
 * Fetch full details for a picked result and map them onto the admin form.
 * Returns a patch object (title, year, rating, genre, duration, language,
 * description, poster, backdrop).
 */
export async function tmdbPatch(result) {
  const map = result.kind === 'tv' ? TV_GENRES : MOVIE_GENRES
  const patch = {
    tmdbId: String(result.tmdbId),
    kind: result.kind,
    title: result.title || '',
    rating: result.rating || '0.0',
    genre: pickGenre(result.genreIds, map),
    description: result.overview || '',
    poster: result.poster || '',
    backdrop: result.backdrop || '',
    year: Number(String(result.date || '').slice(0, 4)) || new Date().getFullYear(),
  }
  try {
    const d = await get(`/${result.kind}/${result.tmdbId}`)
    if (result.kind === 'tv') {
      const seasons = d.number_of_seasons || 1
      patch.duration = `${seasons} Season${seasons > 1 ? 's' : ''}`
      patch.genre = pickGenre((d.genres || []).map(g => g.id), map) || patch.genre
    } else {
      patch.duration = fmtRuntime(d.runtime) || patch.duration
      patch.genre = pickGenre((d.genres || []).map(g => g.id), map) || patch.genre
    }
  } catch {
    /* details are best-effort; search data is enough to fill the form */
  }
  patch.language = LANGS[result.lang || 'en'] || patch.language
  return patch
}
