import React from 'react'
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react'

const privacy = [
  ['Who we are', 'SuperFilx is a demo streaming interface (a portfolio/testing project). This policy explains what the app stores and what it does not.'],
  ['What stays on your device', 'In local mode the app stores everything in your browser\'s localStorage: your sign-in name and email, your watchlist, titles you added in the admin panel, and UI preferences (onboarding seen, autoplay). This data never leaves your device.'],
  ['Firebase (only if configured)', 'If the operator has configured Firebase, sign-in runs through Firebase Authentication (email/password or Google) and your watchlist, profile, admin catalogue changes and coupons are stored in Cloud Firestore. Google processes this data under its own privacy policy.'],
  ['TMDB', 'Title searches in the admin panel are sent to The Movie Database (TMDB). In production the search may go through a server-side proxy so your API key is not exposed. TMDB has its own privacy policy at themoviedb.org.'],
  ['Cookies & tracking', 'The app sets no advertising or analytics cookies. The only storage used is localStorage, which you can clear at any time.'],
  ['External players', 'VLC and MX Player buttons hand the title\'s link to those apps via deep links. What happens inside those apps is governed by their own privacy policies.'],
  ['Your data', 'Clear your browser storage (or use "Log Out") to remove local data. In Firebase mode you can also delete your account from the admin panel or by contacting the operator.'],
  ['Children', 'The app is not directed at children under 13 and collects no knowing data from them.'],
  ['Changes', 'If this policy changes materially, the updated version will appear on this page.'],
  ['Contact', 'Questions? support@superfilx.demo'],
]

const terms = [
  ['1. The service', 'SuperFilx is provided as a demo streaming interface for evaluation and testing. No real streaming, subscription or payment service is provided.'],
  ['2. Accounts', 'You are responsible for keeping your sign-in credentials secure. Admin access is granted by the operator; admins can edit titles, users and coupons on this instance.'],
  ['3. Acceptable use', 'Do not use the app to upload unlawful, infringing, hateful or malicious content, or to attempt to gain unauthorized access to the system.'],
  ['4. Content & licensing', 'The bundled catalogue is placeholder data (royalty-free artwork and a public sample clip). Operators must only add content they own or are licensed to stream. Users may not upload copyrighted material they have no rights to.'],
  ['5. Simulated features', 'Plans, premiums and coupons are simulated for demonstration. They confer no real entitlement and no money is collected.'],
  ['6. Intellectual property', 'The SuperFilx name, logo and interface remain the property of their respective owners. TMDB attribution is required where the TMDB API is used.'],
  ['7. Termination', 'The operator may suspend or delete accounts and content that violate these terms.'],
  ['8. Disclaimer', 'The app is provided "as is", without warranty of any kind. Use it at your own risk; the operator is not liable for any damages arising from its use.'],
  ['9. Changes', 'These terms may be updated from time to time; continued use constitutes acceptance.'],
  ['10. Contact', 'support@superfilx.demo'],
]

export default function Legal({ page, nav }) {
  const isPrivacy = page === 'Privacy'
  const sections = isPrivacy ? privacy : terms

  return (
    <main className="content">
      <article className="legal">
        <button className="btn btn-outline btn-sm" onClick={() => nav('Home')}>
          <ArrowLeft size={15} /> Back to SuperFilx
        </button>

        <p className="kicker" style={{ marginTop: 22 }}>Legal</p>
        <h1>{isPrivacy ? 'Privacy Policy' : 'Terms of Service'}</h1>
        <p className="legal-meta">
          {isPrivacy ? <ShieldCheck size={14} /> : <FileText size={14} />}
          Last updated 30 December 2026 · Demo application
        </p>

        <div className="legal-switch">
          <button className={isPrivacy ? 'on' : ''} onClick={() => nav('Privacy')}>Privacy Policy</button>
          <button className={!isPrivacy ? 'on' : ''} onClick={() => nav('Terms')}>Terms of Service</button>
        </div>

        {sections.map(([title, body]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </section>
        ))}
      </article>
    </main>
  )
}
