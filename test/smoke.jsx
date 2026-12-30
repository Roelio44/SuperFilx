import React from 'react'
import { createRoot } from 'react-dom/client'
import App from '../src/App.jsx'

const sleep = ms => new Promise(r => setTimeout(r, ms))
const $ = sel => document.querySelector(sel)
const $$ = sel => [...document.querySelectorAll(sel)]
const byText = (sel, text) => $$(sel).find(el => el.textContent.replace(/\s+/g, ' ').includes(text))
const pass = []
const fail = []
const step = (name, fn) => {
  try { fn(); pass.push(name) } catch (e) { fail.push(`${name}: ${e.message}`) }
}
const click = (el, name = 'element') => {
  if (!el) throw new Error(`could not find ${name}`)
  el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true }))
}
const setValue = (el, value) => {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
  setter.call(el, value)
  el.dispatchEvent(new window.Event('input', { bubbles: true }))
}
const submit = form => form.dispatchEvent(new window.Event('submit', { bubbles: true, cancelable: true }))

async function main() {
  const root = createRoot(document.getElementById('root'))
  root.render(<App />)
  await sleep(60)

  step('onboarding screen renders', () => {
    if (!byText('.onboard-tag', 'Watch')) throw new Error('tagline missing')
    if ($$('.collage img').length < 10) throw new Error('poster collage missing')
  })

  click(byText('.onboard-actions button', 'Get Started'), 'Get Started')
  await sleep(60)
  step('sign-in opens after Get Started', () => { if (!$('.signin')) throw new Error('no sign-in modal') })

  const form = $('.signin')
  setValue(form.querySelector('input[name="name"]'), 'Riyaj Gaming')
  setValue(form.querySelector('input[name="email"]'), 'riyaj@example.com')
  submit(form)
  await sleep(60)

  step('home hero renders', () => { if (!$('.hero h1')?.textContent.trim()) throw new Error('no hero title') })
  step('trending ranked row', () => { if ($$('.rank-card').length < 3) throw new Error('ranked cards missing') })
  step('genre chips', () => { if ($$('.chip').length < 5) throw new Error('chips missing') })
  step('top bar avatar shows initial', () => {
    if ($('.avatar-btn .av')?.textContent.trim() !== 'R') throw new Error('avatar wrong: ' + $('.avatar-btn .av')?.textContent)
  })

  click(byText('.nav-link', 'Movies'), 'Movies nav')
  await sleep(50)
  step('movies grid populated', () => {
    const n = $$('.movie-grid .movie-card').length
    if (n < 6) throw new Error(`only ${n} cards`)
  })

  click($('.movie-grid .poster'), 'poster')
  await sleep(50)
  step('detail modal opens', () => { if (!$('.detail-body h2')) throw new Error('no detail modal') })

  click(byText('.tab', 'Cast'), 'Cast tab')
  await sleep(30)
  step('cast tab lists actors', () => { if (!$('.cast-row .cast-person')) throw new Error('no cast') })

  click(byText('.tab', 'Similar'), 'Similar tab')
  await sleep(30)
  step('similar tab lists titles', () => { if ($$('.movie-grid .movie-card').length < 1) throw new Error('no similar') })

  click(byText('.modal .btn', 'Play Now'), 'Play Now')
  await sleep(60)
  step('player overlay opens', () => { if (!$('.player-overlay')) throw new Error('player missing') })
  step('player shows controls + up next', () => {
    if (!$('.scrub')) throw new Error('no scrubber')
    if ($$('.next-card').length < 3) throw new Error('up next missing')
    if (!$('.autoplay .switch')) throw new Error('autoplay toggle missing')
  })

  const beforeTitle = $('.player-top h3')?.textContent
  const firstNext = $('.next-card b')?.textContent
  click($('.next-card'), 'up next card')
  await sleep(50)
  step('up next switches title', () => {
    const now = $('.player-top h3')?.textContent
    if (!now || now === beforeTitle) throw new Error(`before="${beforeTitle}" now="${now}" target="${firstNext}"`)
  })

  click($('.autoplay .switch'), 'autoplay switch')
  await sleep(30)
  step('autoplay toggles off', () => { if ($('.autoplay .switch')?.classList.contains('on')) throw new Error('still on') })

  click($('.player-top .icon-btn'), 'back')
  await sleep(50)
  step('player closes', () => { if ($('.player-overlay')) throw new Error('still open') })
  step('detail modal closes when playback starts', () => { if ($('.detail-body')) throw new Error('still open') })

  const search = $('.searchbox input')
  setValue(search, 'zzzz-no-such-title')
  await sleep(50)
  step('empty search state', () => { if (!$('.empty')) throw new Error('no empty state') })
  setValue(search, 'batman')
  await sleep(50)
  step('search finds title', () => {
    const cards = $$('.movie-grid .movie-card, .row-scroll .movie-card').length
    if (cards < 1) throw new Error('no results for "batman"')
  })
  setValue(search, '')
  await sleep(40)

  click(byText('.nav-link', 'Movies'), 'Movies nav')
  await sleep(40)
  step('watchlist add button works', () => {
    const btn = $('.movie-grid .add-btn')
    if (!btn) throw new Error('no add button')
    click(btn, 'add to list')
  })
  await sleep(40)
  step('watchlist persists to storage', () => {
    const list = JSON.parse(localStorage.getItem('sf-watchlist') || '[]')
    if (list.length < 1) throw new Error('not persisted')
  })

  click(byText('.nav-link', 'My List'), 'My List nav')
  await sleep(40)
  step('my list view shows saved title', () => {
    if (!byText('.section-head h2', 'My List')) throw new Error('no my list header')
    if ($$('.movie-grid .movie-card').length < 1) throw new Error('saved title not shown')
  })

  // ---- legal pages ----
  click(byText('footer button', 'Terms'), 'Terms link')
  await sleep(40)
  step('terms page renders', () => {
    if (!byText('.legal h1', 'Terms of Service')) throw new Error('no terms page')
  })
  click(byText('.legal-switch button', 'Privacy Policy'), 'privacy switch')
  await sleep(40)
  step('privacy page renders', () => {
    if (!byText('.legal h1', 'Privacy Policy')) throw new Error('no privacy page')
  })
  click(byText('.legal .btn', 'Back to SuperFilx'), 'back to home')
  await sleep(40)
  step('back from legal page to home', () => {
    if (!$('.hero h1')) throw new Error('not on home')
  })

  // ---- movie request flow (user side) ----
  click($('.avatar-btn'), 'avatar')
  await sleep(40)
  click(byText('.menu-pop button', 'My Profile'), 'My Profile')
  await sleep(40)
  click(byText('.menu-list button', 'Request a Movie'), 'Request a Movie')
  await sleep(40)
  step('request modal opens', () => { if (!$('.request')) throw new Error('no request modal') })
  setValue($('.request input[name="title"]'), 'Interstellar')
  setValue($('.request input[name="year"]'), '2014')
  submit($('.request'))
  await sleep(60)
  step('request sent and stored', () => {
    const list = JSON.parse(localStorage.getItem('sf-requests') || '[]')
    if (list.length < 1 || list[0].title !== 'Interstellar' || list[0].year !== '2014') {
      throw new Error('not stored: ' + JSON.stringify(list))
    }
    if (list[0].status !== 'new') throw new Error('status should be new')
    if (!$('.req-done')) throw new Error('no success state')
  })
  click(byText('.request .btn', 'Done'), 'Done')
  await sleep(40)
  step('request modal closes', () => { if ($('.request')) throw new Error('still open') })

  click($('.avatar-btn'), 'avatar')
  await sleep(40)
  step('account menu opens', () => { if (!$('.menu-pop')) throw new Error('no menu') })

  click(byText('.menu-pop button', 'Admin Dashboard'), 'Admin Dashboard')
  await sleep(60)
  step('admin dashboard renders', () => {
    if (!$('.admin')) throw new Error('no admin')
    if ($$('.stat').length < 3) throw new Error('stat cards missing')
    if ($$('.recent-card').length < 4) throw new Error('recent movies missing')
  })

  click(byText('.admin-side button', 'Movies'), 'admin Movies')
  await sleep(50)
  step('admin add form renders', () => { if (!$('.admin .form-grid')) throw new Error('no form') })

  const adminForm = $('.admin .form-grid')
  const before = $$('.admin .manage-row').length
  setValue(adminForm.querySelector('input'), 'Test Title')
  const inputs = adminForm.querySelectorAll('input')
  setValue(inputs[1], 'Comedy')
  setValue(inputs[8], 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=900')
  submit(adminForm)
  await sleep(60)
  step('admin adds a title', () => {
    const after = $$('.admin .manage-row').length
    if (after !== before + 1) throw new Error(`rows ${before} -> ${after}`)
  })

  click($$('.admin .delete-btn').pop(), 'delete')
  await sleep(50)
  step('admin deletes a title', () => {
    const after = $$('.admin .manage-row').length
    if (after !== before) throw new Error(`rows -> ${after}`)
  })

  // ---- edit an existing title ----
  click($$('.manage-row .btn')[0], 'edit title')
  await sleep(50)
  step('edit form loads the title', () => {
    const v = $('.form-grid input')?.value
    if (!v) throw new Error('form not filled after clicking edit')
  })
  setValue($('.form-grid input'), 'Edited Title')
  submit($('.form-grid'))
  await sleep(60)
  step('edited title saves', () => {
    if (!byText('.manage-row', 'Edited Title')) throw new Error('edit not visible in list')
  })

  click(byText('.admin-side button', 'Users'), 'Users')
  await sleep(40)
  step('users table renders', () => { if ($$('.table tbody tr').length < 4) throw new Error('no users') })

  // ---- edit a user inline ----
  click($$('.table tbody .btn')[0], 'edit user')
  await sleep(40)
  step('user edit row opens', () => { if (!$('tr.editing')) throw new Error('no editing row') })
  setValue($('tr.editing .cell-input'), 'Renamed User')
  click($('tr.editing .btn-primary'), 'save user')
  await sleep(40)
  step('user rename saves', () => {
    if (!byText('.table tbody tr', 'Renamed User')) throw new Error('rename not visible')
  })

  // ---- promote another user to admin ----
  const row2 = $$('.table tbody tr')[1]
  click(row2.querySelectorAll('.row-actions .btn-outline')[1], 'make admin')
  await sleep(40)
  step('user promoted to admin', () => {
    if (!$$('.table tbody tr')[1].textContent.includes('Admin')) throw new Error('not promoted')
  })

  // ---- delete a user (not self) ----
  const usersBefore = $$('.table tbody tr').length
  click($$('.table .delete-btn').pop(), 'delete user')
  await sleep(40)
  step('user deleted', () => {
    const after = $$('.table tbody tr').length
    if (after !== usersBefore - 1) throw new Error(`rows ${usersBefore} -> ${after}`)
  })

  click(byText('.admin-side button', 'Subscriptions'), 'Subscriptions')
  await sleep(40)
  step('subscriptions render', () => { if ($$('.panel').length < 1) throw new Error('no plans') })

  // ---- create a coupon ----
  const couponInputs = $$('.coupon-bar input')
  setValue(couponInputs[0], 'TEST50')
  setValue(couponInputs[1], '50')
  submit($('.coupon-bar'))
  await sleep(50)
  step('coupon created', () => {
    if (!byText('.manage-row', 'TEST50')) throw new Error('coupon not listed')
  })

  // ---- give a user premium days ----
  click(byText('.manage-row .btn', 'Give premium'), 'give premium')
  await sleep(50)
  step('premium granted with expiry', () => {
    const row = $('.cell-input.days')?.closest('.manage-row')
    if (!row || !row.textContent.includes('premium until')) throw new Error('no expiry shown')
  })

  click($$('.manage-row .delete-btn').pop(), 'delete coupon')
  await sleep(40)
  step('coupon deleted', () => {
    if (byText('.manage-row', 'TEST50')) throw new Error('coupon still there')
  })

  // ---- admin inbox for movie requests ----
  click(byText('.admin-side button', 'Requests'), 'Requests')
  await sleep(40)
  step('admin sees the movie request', () => {
    if (!byText('.manage-row', 'Interstellar')) throw new Error('request not listed')
    if (!byText('.manage-row', '(2014)')) throw new Error('year missing')
  })
  click($$('.manage-row .delete-btn').pop(), 'delete request')
  await sleep(40)
  step('admin deletes the request', () => {
    if (byText('.manage-row', 'Interstellar')) throw new Error('still listed')
  })

  click(byText('.admin-side button', 'Settings'), 'Settings')
  await sleep(40)
  step('settings toggles render', () => { if ($$('.settings-row').length < 3) throw new Error('no toggles') })

  click($('.admin-side button'), 'Dashboard')
  await sleep(40)
  step('dashboard shows real numbers', () => {
    const statUsers = Number($$('.stat b')[1]?.textContent)
    const stored = JSON.parse(localStorage.getItem('sf-users') || '[]')
    if (statUsers !== stored.length) throw new Error(`stat ${statUsers} vs store ${stored.length}`)
    const statTitles = Number($$('.stat b')[0]?.textContent)
    const titles = JSON.parse(localStorage.getItem('sf-movies') || '[]').filter(m => m.type === 'Movie')
    if (statTitles !== titles.length) throw new Error(`titles ${statTitles} vs ${titles.length}`)
  })
  click(byText('.admin-side button', 'Back to app'), 'Back to app')
  await sleep(50)
  step('exits admin back to app', () => { if ($('.admin')) throw new Error('still in admin') })

  click($('.avatar-btn'), 'avatar')
  await sleep(40)
  click(byText('.menu-pop button', 'Log Out'), 'Log Out')
  await sleep(60)
  step('logout returns to onboarding', () => {
    if (!$('.onboarding')) throw new Error('did not return to onboarding')
    if (localStorage.getItem('sf-user') !== 'null') throw new Error('user not cleared')
  })

  // ---- auth wall: guests may browse but cannot open or watch titles ----
  click(byText('.onboard-actions button', 'Get Started'), 'Get Started')
  await sleep(60)
  click($('.signin .modal-close'), 'close sign-in')
  await sleep(60)
  step('guest lands on home', () => { if (!$('.hero h1')) throw new Error('no hero for guest') })
  step('guest hero prompts sign in', () => {
    if (!byText('.hero-actions .btn', 'Sign in to watch')) throw new Error('hero does not prompt sign-in')
  })

  click($('.row-scroll .poster'), 'trending poster')
  await sleep(50)
  step('opening a title requires sign-in', () => {
    if ($('.detail-body')) throw new Error('detail modal opened for guest')
    if (!$('.signin')) throw new Error('sign-in modal not raised')
    if (!document.querySelector('.signin')?.textContent.includes('Sign in to open this title')) {
      throw new Error('missing context reason')
    }
  })

  click($('.signin .modal-close'), 'close sign-in')
  await sleep(40)
  click(byText('.hero-actions .btn', 'Sign in to watch'), 'hero sign-in prompt')
  await sleep(50)
  step('watching requires sign-in', () => {
    if (!$('.signin')) throw new Error('no sign-in prompt from Watch Now')
  })

  // sign in again → the interrupted action resumes (title opens)
  const form2 = $('.signin')
  setValue(form2.querySelector('input[name="name"]'), 'Riyaj Gaming')
  setValue(form2.querySelector('input[name="email"]'), 'riyaj@example.com')
  submit(form2)
  await sleep(80)
  step('sign-in resumes the interrupted open', () => {
    if (!$('.detail-body h2')) throw new Error('title did not open after sign-in')
  })

  console.log(pass.map(p => `  ok  ${p}`).join('\n'))
  if (fail.length) {
    console.error('\nFAILED:')
    fail.forEach(f => console.error('  x  ' + f))
    process.exitCode = 1
  } else {
    console.log(`\nALL ${pass.length} CHECKS PASSED`)
  }
}

export default main().catch(e => {
  console.error('FATAL:', e)
  process.exitCode = 1
})
