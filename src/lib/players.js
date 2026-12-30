// External player deep links: open a title's direct link in VLC, MX Player or a
// plain browser tab. All calls are best-effort — if no app handles the scheme
// nothing happens and the in-app web player still works.

/**
 * @param {'web'|'vlc'|'mx'} kind
 * @param {string} url
 */
export function openExternal(kind, url) {
  if (!url) return
  if (kind === 'vlc') {
    // VLC registers the `vlc://` protocol handler (desktop + Android).
    window.location.href = `vlc://${url}`
    return
  }
  if (kind === 'mx') {
    // Android intent deep link → MX Player (free package; falls back silently).
    const bare = String(url).replace(/^https?:\/\//, '')
    const scheme = String(url).startsWith('http') ? 'https' : 'http'
    window.location.href =
      `intent://${bare}#Intent;scheme=${scheme};action=android.intent.action.VIEW;` +
      'package=com.mxtech.videoplayer.ad;S.browser_fallback_url=' +
      encodeURIComponent('https://play.google.com/store/apps/details?id=com.mxtech.videoplayer.ad') +
      ';end'
    return
  }
  window.open(url, '_blank', 'noopener,noreferrer')
}

/** Human label for a link kind. */
export const LINK_LABELS = { web: 'Web Player', vlc: 'VLC', mx: 'MX Player' }
