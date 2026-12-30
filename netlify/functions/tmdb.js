// TMDB proxy — keeps your TMDB API key on the server (Netlify function).
//
// Deploy with env var TMDB_API_KEY in Site settings → Environment variables,
// then set VITE_TMDB_PROXY=https://<your-site>.netlify.app/.netlify/functions/tmdb
// and rebuild. Without VITE_TMDB_PROXY the client falls back to its own key.

const ALLOWED = /^\/(search\/(movie|tv)|(movie|tv)\/\d+)$/

export async function handler(event) {
  const key = process.env.TMDB_API_KEY
  if (!key) {
    return json(500, { error: 'TMDB_API_KEY is not set on the server' })
  }

  const params = event.queryStringParameters || {}
  const path = params.path
  if (typeof path !== 'string' || !ALLOWED.test(path)) {
    return json(400, { error: 'unsupported TMDB path' })
  }

  const url = new URL(`https://api.themoviedb.org/3${path}`)
  url.searchParams.set('api_key', key)
  Object.entries(params).forEach(([k, v]) => {
    if (k !== 'path' && typeof v === 'string') url.searchParams.set(k, v)
  })

  try {
    const upstream = await fetch(url)
    const data = await upstream.json()
    return {
      statusCode: upstream.status,
      headers: {
        'content-type': 'application/json',
        'cache-control': 'public, max-age=3600',
      },
      body: JSON.stringify(data),
    }
  } catch (err) {
    return json(502, { error: String(err?.message || err) })
  }
}

const json = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
})
