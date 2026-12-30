// Brand marks and social icons drawn as inline SVG (no external icon deps).

export function LogoMark({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      {/* gold crown */}
      <path
        d="M17.5 14.2 22 21l6.4-8.4L34.6 21l6.3-8.4L45 21l3.4-5.6c1.9 1.3 3 3.5 3 5.9 0 2.3-1 4.3-2.7 5.6L17.2 34c-2.1-1.6-3.4-4.1-3.4-7 0-2.9 1.6-5.6 4.2-7.2l-.5-.9 3.9 2.4z"
        fill="#FFC400"
        stroke="#0b0b0d"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* red play badge */}
      <path
        d="M22 30.5h24c2.6 0 4.7 2.1 4.7 4.7v6.6c0 5.6-4.6 10.2-10.2 10.2H27.5c-5.6 0-10.2-4.6-10.2-10.2v-6.6c0-2.6 2.1-4.7 4.7-4.7z"
        fill="#E50914"
      />
      <path d="M29.5 37.2v13.4L41.8 44z" fill="#fff" />
    </svg>
  )
}

export function Wordmark({ size = 26 }) {
  return (
    <span className="wordmark" style={{ fontSize: size }}>
      SUPER<span>FLIX</span>
    </span>
  )
}

export function BrandLogo({ size = 30, showTagline = false }) {
  return (
    <span className="brand-logo">
      <LogoMark size={size} />
      <span className="brand-logo-text">
        <Wordmark size={size * 0.82} />
        {showTagline && <small>Watch • Enjoy • Anytime, Anywhere</small>}
      </span>
    </span>
  )
}

export function GoogleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  )
}

export function AppleIcon({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M16.365 1.43c0 1.14-.47 2.21-1.22 3.01-.82.87-2.16 1.54-3.28 1.45-.14-1.1.44-2.26 1.15-3.03.79-.86 2.17-1.5 3.35-1.43zM20.79 8.6c-.19.12-2.86 1.65-2.83 4.9.03 3.9 3.42 5.2 3.46 5.22-.03.09-.54 1.86-1.79 3.68-1.08 1.58-2.2 3.16-3.97 3.19-1.73.03-2.29-1.03-4.27-1.03-1.99 0-2.61 1-4.25 1.06-1.7.06-3-1.71-4.09-3.28C1.13 19.1-.72 13.4 1.75 9.62c1.23-1.88 3.43-3.08 5.81-3.11 1.68-.03 3.26 1.13 4.27 1.13 1.01 0 2.91-1.4 4.91-1.19.84.03 3.19.34 4.7 2.58-.12.08-2.81 1.64-2.65 4.47z" />
    </svg>
  )
}

export function CrownBadge({ size = 13 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M17.5 14.2 22 21l6.4-8.4L34.6 21l6.3-8.4L45 21l3.4-5.6c1.9 1.3 3 3.5 3 5.9 0 2.3-1 4.3-2.7 5.6L17.2 34c-2.1-1.6-3.4-4.1-3.4-7 0-2.9 1.6-5.6 4.2-7.2l-.5-.9 3.9 2.4z"
        fill="#FFC400"
      />
    </svg>
  )
}
