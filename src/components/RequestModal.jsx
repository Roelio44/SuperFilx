import React, { useState } from 'react'
import { X, Send, CheckCircle2, Clapperboard } from 'lucide-react'
import { BrandLogo } from '../icons.jsx'

export default function RequestModal({ user, onClose, onSubmit }) {
  const [sent, setSent] = useState(false)
  const [sentTitle, setSentTitle] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const els = e.target.elements
    const title = (els.namedItem('title')?.value || '').trim()
    if (!title) { setError('Please enter the movie or show name.'); return }
    setError('')
    setBusy(true)
    const res = await onSubmit({
      title,
      year: (els.namedItem('year')?.value || '').trim(),
      note: (els.namedItem('note')?.value || '').trim(),
    })
    setBusy(false)
    if (res?.ok) { setSentTitle(title); setSent(true) }
    else setError(res?.error || 'Could not send your request.')
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <form className="modal request" onSubmit={submit} onClick={e => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>

        {sent ? (
          <div className="req-done">
            <CheckCircle2 size={44} />
            <h2>Request sent!</h2>
            <p className="muted">
              We received your request for <b>“{sentTitle}”</b>. Our team will review it — you can track it in the admin panel.
            </p>
            <div className="btn-row">
              <button type="button" className="btn btn-outline" onClick={() => setSent(false)}>Send another</button>
              <button type="button" className="btn btn-primary" onClick={onClose}>Done</button>
            </div>
          </div>
        ) : (
          <>
            <BrandLogo size={34} showTagline />
            <h2>Request a Movie</h2>
            <p className="muted">
              Missing something? Tell us the title and year — we&apos;ll look into adding it.
            </p>

            <label className="field">
              Movie / show name *
              <input name="title" required placeholder="e.g. Interstellar" autoComplete="off" />
            </label>
            <label className="field">
              Year
              <input name="year" type="number" min="1888" max={new Date().getFullYear() + 2} placeholder="e.g. 2014" />
            </label>
            <label className="field">
              Note <span style={{ color: 'var(--muted)' }}>(optional)</span>
              <textarea name="note" placeholder="Language, platform, anything else…" style={{ minHeight: 70 }} />
            </label>

            {user && (
              <p className="hint" style={{ marginTop: 0 }}>
                Requesting as <b>{user.name}</b>{user.email ? ` · ${user.email}` : ''}
              </p>
            )}
            {error && <p className="field-error" role="alert">{error}</p>}

            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
              <Send size={16} /> {busy ? 'Sending…' : 'Send request'}
            </button>

            <small className="muted" style={{ display: 'block', marginTop: 18, textAlign: 'center' }}>
              <Clapperboard size={12} style={{ verticalAlign: -2 }} /> Requests are reviewed by the SuperFilx team.
            </small>
          </>
        )}
      </form>
    </div>
  )
}
