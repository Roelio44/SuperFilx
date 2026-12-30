import React from 'react'
import { Play, Plus, Check } from 'lucide-react'

export default function PosterCard({ movie, rank, inList, onOpen, onToggle, showType = false }) {
  return (
    <article className={rank ? 'movie-card rank-card' : 'movie-card'}>
      {rank && <span className="rank">{rank}</span>}
      <button className="poster" onClick={() => onOpen(movie)} aria-label={`Open ${movie.title}`}>
        <img src={movie.poster} alt={movie.title} loading="lazy" />
        <span className="grad" />
        {showType && <span className="badge-type">{movie.type}</span>}
        <span className="badge-rating">★ {movie.rating}</span>
        <span className="play-fab"><Play size={22} fill="currentColor" /></span>
      </button>
      <div className="card-info">
        <div className="txt">
          <h3>{movie.title}</h3>
          <p>{movie.year} · {movie.genre} · {movie.duration}</p>
        </div>
        <button
          className={inList ? 'add-btn on' : 'add-btn'}
          onClick={() => onToggle(movie.id)}
          title={inList ? 'Remove from My List' : 'Add to My List'}
          aria-label={inList ? 'Remove from My List' : 'Add to My List'}
        >
          {inList ? <Check size={16} /> : <Plus size={16} />}
        </button>
      </div>
    </article>
  )
}
