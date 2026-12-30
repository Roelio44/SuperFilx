import React from 'react'
import { Film, SearchX } from 'lucide-react'
import PosterCard from './PosterCard.jsx'

export default function Catalog({
  view, movies, watchlist, query, genre, setGenre, genres, onOpen, onToggle, onClear,
}) {
  const inList = id => watchlist.includes(id)
  const q = query.trim().toLowerCase()

  let list = movies
  if (view === 'Movies') list = list.filter(m => m.type === 'Movie')
  if (view === 'Series') list = list.filter(m => m.type === 'Series')
  if (view === 'My List') list = list.filter(m => watchlist.includes(m.id))
  if (genre !== 'All') list = list.filter(m => m.genre === genre)
  if (q) list = list.filter(m => m.title.toLowerCase().includes(q) || m.genre.toLowerCase().includes(q))

  const meta = {
    Movies: { kicker: 'Full feature library', title: 'Movies' },
    Series: { kicker: 'Episodic binge', title: 'TV Shows' },
    'My List': { kicker: 'Your collection', title: 'My List' },
  }[view]

  return (
    <main className="content">
      <div className="section-head">
        <div>
          <p className="kicker">{meta.kicker}</p>
          <h2>{meta.title}</h2>
        </div>
        <select className="select" value={genre} onChange={e => setGenre(e.target.value)} aria-label="Filter by genre">
          {genres.map(g => <option key={g}>{g}</option>)}
        </select>
      </div>

      <div className="chips" style={{ marginBottom: 24 }}>
        {genres.map(g => (
          <button key={g} className={g === genre ? 'chip active' : 'chip'} onClick={() => setGenre(g)}>{g}</button>
        ))}
      </div>

      {list.length ? (
        <div className="movie-grid">
          {list.map(m => (
            <PosterCard key={m.id} movie={m} showType inList={inList(m.id)} onOpen={onOpen} onToggle={onToggle} />
          ))}
        </div>
      ) : (
        <div className="empty">
          {view === 'My List' ? <Film size={38} /> : <SearchX size={38} />}
          <h3>{view === 'My List' ? 'Your list is empty' : 'No titles found'}</h3>
          <p>
            {view === 'My List'
              ? 'Tap the + on any poster to save it here.'
              : 'Try another search or clear the genre filter.'}
          </p>
          {(query || genre !== 'All') && (
            <button className="btn btn-ghost btn-sm" style={{ marginTop: 16 }} onClick={onClear}>Clear filters</button>
          )}
        </div>
      )}
    </main>
  )
}
