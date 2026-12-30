import React, { useState } from 'react'
import { X } from 'lucide-react'
import { BrandLogo, GoogleIcon, AppleIcon } from '../icons.jsx'
import { firebaseEnabled } from '../lib/auth.js'

const cloud = firebaseEnabled

export default function SignIn({ onClose, onSubmit, reason }) {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const els = e.target.elements
    setError('')
    setBusy(true)
    const res = await onSubmit({
      provider: 'email',
      mode,
      name: (els.namedItem('name')?.value || '').trim(),
      email: (els.namedItem('email')?.value || '').trim(),
      password: els.namedItem('password')?.value || '',
    })
    setBusy(false)
    if (!res?.ok) setError(res?.error || 'Sign-in failed. Please try again.')
  }

  const google = async () => {
    setError('')
    setBusy(true)
    const res = await onSubmit({ provider: 'google', mode })
    setBusy(false)
    if (!res?.ok) setError(res?.error || 'Google sign-in failed.')
  }

  const demo = async () => {
    const els = document.getElementById('sf-demo-form')
    setError('')
    setBusy(true)
    const res = await onSubmit({
      provider: 'local',
      name: els?.elements?.namedItem('name')?.value || '',
      email: els?.elements?.namedItem('email')?.value || '',
    })
    setBusy(false)
    if (!res?.ok) setError(res?.error || 'Sign-in failed.')
  }

  return (
    <div className="backdrop" onClick={onClose}>
      <form
        id={cloud ? undefined : 'sf-demo-form'}
        className="modal signin"
        onSubmit={cloud ? submit : (e) => { e.preventDefault(); demo() }}
        onClick={e => e.stopPropagation()}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close"><X size={19} /></button>

        <BrandLogo size={34} showTagline />
        <h2>{cloud && mode === 'signup' ? 'Create your account' : 'Welcome to SuperFilx'}</h2>
        <p className="muted">{reason || 'Sign in to sync your watchlist across devices.'}</p>

        {cloud && (
          <div className="seg" role="tablist" aria-label="Sign in or create account">
            <button type="button" className={mode === 'signin' ? 'on' : ''} onClick={() => setMode('signin')}>Sign in</button>
            <button type="button" className={mode === 'signup' ? 'on' : ''} onClick={() => setMode('signup')}>Create account</button>
          </div>
        )}

        {(mode === 'signup' || !cloud) && (
          <label className="field">
            Your name
            <input name="name" placeholder="Movie Fan" autoComplete="name" />
          </label>
        )}
        <label className="field">
          Email
          <input name="email" type="email" required placeholder="you@example.com" autoComplete="email" />
        </label>
        {cloud && (
          <label className="field">
            Password
            <input
              name="password" type="password" required minLength={6}
              placeholder="At least 6 characters"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />
          </label>
        )}

        {error && <p className="field-error" role="alert">{error}</p>}

        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : cloud ? (mode === 'signup' ? 'Create account' : 'Sign in') : 'Continue'}
        </button>

        <div className="or-row">or continue with</div>
        <div className="social-row">
          <button type="button" className="social-btn" title="Continue with Google" aria-label="Continue with Google" onClick={google} disabled={busy}><GoogleIcon /></button>
          <button type="button" className="social-btn apple" title="Continue with Apple" aria-label="Continue with Apple" disabled={busy}><AppleIcon /></button>
        </div>

        <small className="muted" style={{ display: 'block', marginTop: 24, textAlign: 'center' }}>
          {cloud
            ? 'Secured by Firebase Authentication.'
            : 'Demo sign-in only — no password is stored. Add Firebase credentials (.env) for real accounts.'}
        </small>
      </form>
    </div>
  )
}
