import React from 'react'
import { Play, Info, ChevronRight, Film, Flame } from 'lucide-react'
import PosterCard from './PosterCard.jsx'
import { genreList } from '../data.js'

export default function Home({
  featured, trending, movies, watchlist, signedIn, onOpen, onToggle, onGenre, query, results,
}) {
  const inList = id => watchlist.includes(id)
  const genres = genreList.filter(g => movies.some(m => m.genre === g))
  const series = movies.filter(m => m.type === 'Series')
  const popular = movies.filter(m => m.type === 'Movie' && !m.trending)

  return (
    <main className="content" style={{ paddingTop: 0 }}>
      {featured && !query && (
        <section
          className="hero"
          style={{
            backgroundImage: `linear-gradient(90deg, rgba(6,6,7,.96) 0%, rgba(6,6,7,.7) 45%, rgba(6,6,7,.1) 100%), url("${featured.backdrop || featured.poster}")`,
            marginLeft: 'calc(-1 * clamp(16px, 4vw, 48px))',
            marginRight: 'calc(-1 * clamp(16px, 4vw, 48px))',
            marginBottom: '34px',
          }}
        >
          <div className="hero-content">
            <p className="eyebrow"><span className="live-dot" /> Now Streaming · SuperFilx Original</p>
            <h1>{featured.title}</h1>
            <div className="meta">
              <span className="match">98% Match</span>
              <span>{featured.year}</span>
              <span>{featured.duration}</span>
              <span className="chip-hd">{featured.quality}</span>
              <span className="rating">★ {featured.rating}</span>
            </div>
            <p>{featured.description}</p>
            <div className="hero-actions">
              <button className="btn btn-primary" onClick={() => onOpen(featured)}>
                <Play size={18} fill="currentColor" /> {signedIn ? 'Watch Now' : 'Sign in to watch'}
              </button>
              <button className="btn btn-outline" onClick={() => onToggle(featured.id)}>
                <Info size={18} /> {inList(featured.id) ? 'In My List' : 'My List'}
              </button>
            </div>
          </div>
        </section>
      )}

      {query ? (
        <section className="section">
          <div className="section-head">
            <div>
              <p className="kicker">Search results</p>
              <h2>“{query}”</h2>
            </div>
          </div>
          {results.length ? (
            <div className="movie-grid">
              {results.map(m => (
                <PosterCard key={m.id} movie={m} showType inList={inList(m.id)} onOpen={onOpen} onToggle={onToggle} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <Film size={38} />
              <h3>No titles found</h3>
              <p>Try a different title, genre or type.</p>
            </div>
          )}
        </section>
      ) : (
        <>
          {trending.length > 0 && (
            <section className="section">
              <div className="section-head">
                <div>
                  <p className="kicker"><Flame size={11} style={{ verticalAlign: -1 }} /> What everyone’s watching</p>
                  <h2>Trending Now</h2>
                </div>
                <button className="see-all" onClick={() => onGenre('All')}>See All <ChevronRight size={15} /></button>
              </div>
              <div className="row-scroll">
                {trending.map((m, i) => (
                  <PosterCard key={m.id} movie={m} rank={i + 1} inList={inList(m.id)} onOpen={onOpen} onToggle={onToggle} />
                ))}
              </div>
            </section>
          )}

          <section className="section">
            <div className="section-head">
              <div>
                <p className="kicker">Find your mood</p>
                <h2>Browse by Genre</h2>
              </div>
            </div>
            <div className="chips">
              {genres.map(g => (
                <button key={g} className="chip" onClick={() => onGenre(g)}>{g}</button>
              ))}
            </div>
          </section>

          {popular.length > 0 && (
            <section className="section">
              <div className="section-head">
                <div>
                  <p className="kicker">Hand-picked for you</p>
                  <h2>Popular Movies</h2>
                </div>
                <button className="see-all" onClick={() => onGenre('All')}>See All <ChevronRight size={15} /></button>
              </div>
              <div className="row-scroll">
                {popular.map(m => (
                  <PosterCard key={m.id} movie={m} inList={inList(m.id)} onOpen={onOpen} onToggle={onToggle} />
                ))}
              </div>
            </section>
          )}

          {series.length > 0 && (
            <section className="section">
              <div className="section-head">
                <div>
                  <p className="kicker">Binge-worthy stories</p>
                  <h2>Web Series</h2>
                </div>
                <button className="see-all" onClick={() => onGenre('All')}>See All <ChevronRight size={15} /></button>
              </div>
              <div className="row-scroll">
                {series.map(m => (
                  <PosterCard key={m.id} movie={m} showType inList={inList(m.id)} onOpen={onOpen} onToggle={onToggle} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </main>
  )
}
