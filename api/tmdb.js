// TMDB proxy — keeps your TMDB API key on the server (Vercel serverless).
//
// Deploy: `vercel deploy` with an env var TMDB_API_KEY set in the project
// settings, then set VITE_TMDB_PROXY=https://<your-app>.vercel.app/api/tmdb
// in the same project and rebuild. Without VITE_TMDB_PROXY the client falls
// back to its own key (local dev).

const ALLOWED = /^\/(search\/(movie|tv)|(movie|tv)\/\d+)$/

export default async function handler(req, res) {
  const key = process.env.TMDB_API_KEY
  if (!key) {
    return res.status(500).json({ error: 'TMDB_API_KEY is not set on the server' })
  }

  const { path, ...rest } = req.query
  if (typeof path !== 'string' || !ALLOWED.test(path)) {
    return res.status(400).json({ error: 'unsupported TMDB path' })
  }

  const url = new URL(`https://api.themoviedb.org/3${path}`)
  url.searchParams.set('api_key', key)
  Object.entries(rest).forEach(([k, v]) => {
    if (typeof v === 'string') url.searchParams.set(k, v)
  })

  try {
    const upstream = await fetch(url)
    const data = await upstream.json()
    res.setHeader('Cache-Control', 's-maxage=3600')
    res.status(upstream.status).json(data)
  } catch (err) {
    res.status(502).json({ error: String(err?.message || err) })
  }
}
