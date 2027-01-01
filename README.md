# SuperFilx — Movies · Web Series · TV Shows

A responsive React/Vite streaming web app built from the **SuperFilx design spec** (black & red streaming UI), with a Capacitor Android wrapper.

## What's implemented

**Brand & shell**
- SUPERFLIX logo (crown + play mark) and wordmark, "Watch • Enjoy • Anytime, Anywhere" tagline
- Sticky top bar (logo, Home / Movies / Series / My List, search, notifications, account menu)
- Bottom tab bar on small screens: Home · Movies · TV Shows · My List · Profile

**Screens**
- **Onboarding** — poster collage, Get Started / Sign In, continue with Google or Apple
- **Home** — full-bleed hero (Now Streaming, 98% Match, Watch Now / My List), *Trending Now* ranked row, *Browse by Genre* chips, *Popular Movies* and *Web Series* rows
- **Movies / TV Shows / My List** — poster grid with genre select + chips, live search, empty states
- **Title details** — backdrop, meta (year, runtime, language, quality, rating), Play Now + My List, tabs for **Details / Cast / Similar**
- **Player** — custom controls (play/pause, red scrubber, timestamps, mute, speed menu, fullscreen), **Up Next** with Autoplay toggle, "More like this"
- **Profile** — avatar, premium badge, stats, menu (My List, Continue Watching, Downloads, Account Settings, Subscription, Help & Support, **Request a Movie**, Log Out), gold Premium upsell card. **Admin Dashboard appears only for admins.**
- **Admin dashboard** — sidebar (Dashboard, Movies, TV Shows, Users, Subscriptions, Settings), all numbers computed from real data (titles, accounts, premiums, coupons, admins), add/edit/delete titles, TMDB import, user management, coupons, premium grants, settings toggles

**Admin tools**
- **Movies / TV Shows** — full add **and edit** form (metadata + poster/backdrop), **TMDB import**: search TMDB and auto-fill title, year, rating, genre, runtime/seasons, language, description and artwork (`VITE_TMDB_API_KEY` in `.env`), plus per-title **direct links**: Web player (mp4/HLS), **VLC** (`vlc://…`) and **MX Player** (Android intent) — shown as buttons in the detail modal and the player
- **Users** — inline edit of name, email, plan, status and premium-until date, **make/remove admin** (shield button), delete accounts (your own is protected)
- **Subscriptions** — plan panels with live subscriber counts, **coupon creation** (code, % or ₹ off, expiry, max uses) with active toggle and delete, and **premium grants**: give any user N days of premium or remove premium
- **Requests** — inbox of user-submitted movie requests (name + year + note, sent from *Profile → Request a Movie*, signed-in only): mark handled, delete, or one-click **Add** to pre-fill the title form with the requested name/year; new-request count shows on the dashboard
- **Access control** — the admin entry points (top-bar menu, profile menu) render only for admins, and the `/Admin` view redirects non-admins. In local mode the signed-in browser owner is the admin; in Firebase mode it follows the `role: 'admin'` field on the user document (the first account in an empty collection is promoted automatically)

Everything persists to `localStorage` (`sf-movies`, `sf-watchlist`, `sf-user`, `sf-booted`, `sf-autoplay`), and syncs to the cloud when Firebase is configured (see below).

## Firebase (optional cloud mode)
The app is **config-ready**: without credentials it runs exactly as before (local demo sign-in + `localStorage`). Add Firebase and it switches to real accounts + cross-device sync — no code changes.

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com) → add a **Web app** → copy the config.
2. Enable **Authentication** (Email/Password + Google) and **Cloud Firestore** in the console.
3. Copy `.env.example` to `.env` and fill in the values:
   ```bash
   cp .env.example .env
   ```
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
4. `npm run dev` — the footer will read **Sync: Firebase** instead of **Sync: Local storage**.

What syncs: email/password + Google sign-in (`src/lib/auth.js`), the watchlist, the shared admin catalogue (`src/lib/cloud.js`, Firestore `titles/{id}` + `meta/catalog`), users (`users/{uid}` — also the profile/role doc), coupons (`coupons/{id}`) and movie requests (`requests/{id}`) via `src/lib/store.js`. The catalogue is seeded with the demo titles on first load; titles added locally while signed out are uploaded on sign-in. Any cloud failure logs a warning and falls back to local state, so the UI never breaks.

The Firebase SDK is loaded via dynamic import — local mode never downloads it (main bundle ≈ 215 kB, Firebase chunks load only when configured).

Suggested Firestore rules while developing (lock these down before real users):
```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
    match /titles/{id} {
      allow read: if true;
      allow write: if request.auth != null; // demo only — add admin roles
    }
    match /meta/{doc} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

## Requirements
- Node.js 20+ (LTS recommended) and npm
- Android Studio + Android SDK (only for building an APK)

## Run the website locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Build / preview the production site
```bash
npm run build     # outputs dist/
npm run preview   # serves dist/ (default http://localhost:4173)
```
Deploy `dist/` to any static host (Netlify, Vercel, Cloudflare Pages).

## Publish — pre-launch checklist

**1. Build & deploy**
```bash
npm run build        # → dist/
# Vercel:   vercel deploy --prod        (api/tmdb.js is picked up automatically)
# Netlify:  netlify deploy --prod       (netlify/functions/tmdb.js is picked up automatically)
```

**2. Environment variables** (host dashboard — `.env` is not deployed)
| Where | Var | Purpose |
|---|---|---|
| Client (build) | `VITE_FIREBASE_*` | switches the app to cloud mode (Firebase console → Settings → Your apps) |
| Client (build) | `VITE_TMDB_PROXY` | e.g. `https://yourapp.vercel.app/api/tmdb` — TMDB key stays on the server |
| Server (runtime) | `TMDB_API_KEY` | the proxy's key — set it in Vercel/Netlify env settings, **not** in client vars |

Without `VITE_TMDB_PROXY` the client falls back to `VITE_TMDB_API_KEY` (fine for local dev; the key is then visible in the bundle).

## Live stream links (local MediaMash / OMSS backend)
SuperFilx can resolve playable HLS stream links on demand from a local MediaMash backend running on the same phone (providers block datacenter IPs, so this works from your phone's IP, not from Vercel/Netlify).

1. Run the MediaMash backend on the phone at `http://localhost:3099` (default `VITE_STREAM_API`).
2. In **Admin → Movies / TV Shows**, use **Import with stream links** to search by title and auto-fill metadata + `videoUrl` / `vlcUrl` / `mxUrl`, or **Resolve stream link** in the form to refresh an expiring link.
3. In the **Player**, tap **Resolve stream** to fetch fresh sources at play time and switch between providers/qualities — HLS plays in-app via `hls.js`, and **VLC** / **MX Player** buttons open the direct link externally.

Set `VITE_STREAM_API` at build time for the default backend URL. Links are signed and expire (a few hours), so resolve again when a stream stops playing.

### Letting other people watch
Datacenter hosts (Vercel, Netlify, etc.) get blocked by providers, so keep the backend running on a residential/mobile connection (your phone) and expose it with a public tunnel:

```bash
cloudflared tunnel --no-autoupdate --url http://127.0.0.1:3099
```

That prints a public `https://…trycloudflare.com` URL. Paste it into **Admin → Settings → Stream backend URL** and click Save — with cloud mode on it is stored in `meta/stream` (public read, admin write) so **every visitor** resolves streams through that URL, while the backend still fetches from your phone's residential IP. No rebuild needed to change the URL later.

Quick tunnels change their URL each restart; for a stable URL use a named Cloudflare Tunnel with your own domain, or keep `meta/stream` updated whenever the URL changes. The backend must stay online for anyone to play.

**3. Lock down Firestore**
```bash
npm i -g firebase-tools && firebase login
firebase deploy --only firestore:rules     # uses firestore.rules in this repo
```
Rules in `firestore.rules`: catalogue = public read / **admin-only write**; users = self read+write (role fields are admin-only); coupons = signed-in read / admin write; everything else denied.

**4. Create your first admin** (one-time, from the console — rules can't detect "first user"):
1. Sign in to the deployed app once.
2. Firebase console → Firestore → `users` → your document → add fields `role` = `admin` (string).
3. Reload — the admin panel now appears. Promote everyone else from the **Users** tab (shield button).

**5. Firebase Auth** — Console → Authentication → Settings → *Authorized domains*: add your production domain (otherwise Google sign-in is blocked there).

**6. Legal pages** — Privacy Policy and Terms of Service ship in the app (`src/components/Legal.jsx`, linked in the footer). They're written for a demo; have them reviewed if you add real users, payments or analytics.

**7. Verify before sharing** — `npm test` (44 checks) then click through the live URL: sign-in → browse → admin → TMDB search.

## Run the UI test suite
```bash
npm test
```
`test/run.mjs` bundles `test/smoke.jsx` with esbuild, mounts the real app in jsdom and drives 41 end-to-end checks (onboarding → sign-in → browse → detail tabs → player → search → watchlist → admin CRUD, title editing, user edit/promote/delete, coupons, premium grants, real dashboard numbers → logout).

## Create Android project / APK
```bash
npm install
npx cap add android
npm run android:sync
npm run android:open
```
Then in Android Studio: **Build > Build Bundle(s) / APK(s) > Build APK(s)**. Re-run `npm run android:sync` after web changes.

## Content & licensing
- The catalogue is demo data. Artwork uses royalty-free **Unsplash** placeholders and the player uses a public sample clip — swap in posters, backdrops and `videoUrl`s you own or are licensed to stream. Do not scrape or redistribute copyrighted streams.
- Sign-in is a local demo until Firebase credentials are configured (see **Firebase** section). Replace it with a real auth provider before launch.
- Admin tools are open in this demo — add server-side roles and authorization before deploying publicly.
- Catalogue and watchlist live in `localStorage` locally, and in Firestore when Firebase is configured; treat the cloud rules above as a starting point, not production security.
- Add payments only through compliant providers with server-side verification, plus privacy policy, terms, moderation and a security review.

## Project structure
```text
SuperFilx/
  index.html
  package.json
  vite.config.js
  capacitor.config.json
  firestore.rules       # production security rules (admin-gated writes)
  firebase.json         # firebase CLI reference for the rules
  api/tmdb.js           # Vercel serverless TMDB proxy (key stays server-side)
  netlify/functions/tmdb.js  # Netlify equivalent
  test/
    run.mjs          # jsdom + esbuild test harness
    smoke.jsx        # 44 UI checks
  src/
    App.jsx          # state, routing, persistence, auth/cloud wiring
    firebase.js      # config-ready Firebase bootstrap (lazy SDK)
    data.js          # demo catalogue, users, plans
    icons.jsx        # logo, crown, Google/Apple marks
    styles.css       # full design system
    lib/
      auth.js        # Firebase Auth + local demo fallback
      cloud.js       # Firestore catalogue/watchlist sync + fallback
      store.js       # users + coupons persistence (local/cloud)
      tmdb.js        # TMDB search/import (direct key or server proxy)
      players.js     # VLC / MX Player / web deep links
    components/
      TopBar.jsx  Bottom-nav, search, account menu
      Onboarding.jsx  SignIn.jsx
      Home.jsx  Catalog.jsx  PosterCard.jsx
      DetailModal.jsx  Player.jsx
      Profile.jsx  Admin.jsx  Legal.jsx  RequestModal.jsx
```
