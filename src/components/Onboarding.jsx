import React from 'react'
import { LogoMark, Wordmark, GoogleIcon, AppleIcon } from '../icons.jsx'

export default function Onboarding({ movies, onGetStarted, onSignIn }) {
  const collage = [...movies, ...movies].slice(0, 18)
  return (
    <div className="onboarding">
      <div className="collage" aria-hidden="true">
        {collage.map((m, i) => <img key={`${m.id}-${i}`} src={m.poster} alt="" loading="lazy" />)}
      </div>

      <div className="onboard-inner">
        <div className="onboard-logo">
          <LogoMark size={78} />
          <span className="wordmark">SUPER<span>FLIX</span></span>
        </div>
        <p className="onboard-tag">Watch • Enjoy • Anytime, Anywhere</p>

        <div className="onboard-actions">
          <button className="btn btn-primary btn-block" onClick={onGetStarted}>Get Started</button>
          <button className="btn btn-outline btn-block" onClick={onSignIn}>Sign In</button>
        </div>

        <div className="or-row">or continue with</div>
        <div className="social-row">
          <button className="social-btn" onClick={onSignIn} aria-label="Continue with Google"><GoogleIcon /></button>
          <button className="social-btn apple" onClick={onSignIn} aria-label="Continue with Apple"><AppleIcon /></button>
        </div>

        <p className="onboard-note">
          Movies · Web Series · TV Shows — all in one place.<br />
          Demo interface. Use only content you own or are licensed to stream.
        </p>
      </div>
    </div>
  )
}
