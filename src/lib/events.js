import { SERVER } from './server.js'
import { getUser } from './user.js'

// Counts what people do here, so we can see what they enjoy. Never put names, song titles, search
// words or messages in here: the privacy policy promises that. The server sees what happens inside
// a party by itself. Events wait in the browser until the server has them.

const KEY = 'events'
const read = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}
let waiting = typeof localStorage === 'undefined' ? [] : read()
let timer = 0
let sending = false

const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(waiting))
  } catch {
    // Storage is off: they live as long as the page.
  }
}

export function log(name, props) {
  const party = window.location.pathname.match(/^\/j\/([A-Za-z0-9]{6})/)?.[1].toUpperCase()
  waiting = [...waiting, { id: crypto.randomUUID?.() || String(Math.random()), name, at: Date.now(), props: { ...(party && { party }), ...props } }].slice(-500)
  save()
  timer ||= setTimeout(flush, 1000)
}

const body = (part) => JSON.stringify({ userId: getUser().id, app: 'web', events: part.map(({ name, at, props }) => ({ name, ago: Math.max(0, Date.now() - at), props })) })
const done = (part) => {
  const ids = new Set(part.map((e) => e.id))
  waiting = waiting.filter((e) => !ids.has(e.id))
  save()
}

export async function flush() {
  clearTimeout(timer)
  timer = 0
  if (sending || !waiting.length) return
  sending = true
  const part = waiting.slice(0, 50)
  try {
    // Plain text needs no extra round trip to ask for permission.
    const res = await fetch(`${SERVER}/api/v1/events`, { method: 'POST', body: body(part), keepalive: true })
    if (res.ok || res.status === 400) done(part)
  } catch {
    // Offline: they go out with the next visit.
  }
  sending = false
  if (waiting.length > 0 && waiting[0] !== part[0]) flush()
}

/** Where they came from and how long they stayed. */
export function watchVisit() {
  const query = new URLSearchParams(window.location.search)
  let host
  try {
    host = document.referrer && new URL(document.referrer).hostname
  } catch {
    // Not every referrer is a link.
  }
  const page = window.location.pathname.startsWith('/j/') ? 'invite' : window.location.pathname === '/' ? 'home' : window.location.pathname.slice(1, 40)
  const text = (v) => v?.slice(0, 60) || undefined
  log('visit', { page, from: text(host === window.location.hostname ? '' : host), source: text(query.get('utm_source')), campaign: text(query.get('utm_campaign')), touch: window.matchMedia('(pointer: coarse)').matches })
  document.addEventListener('click', (e) => e.target.closest?.('a[href*="play.google.com"]') && log('play_store_opened', { page }))
  let since = Date.now()
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      since = Date.now()
      return
    }
    log('page_hidden', { seconds: Math.round((Date.now() - since) / 1000) })
    const part = waiting.slice(-50)
    if (navigator.sendBeacon?.(`${SERVER}/api/v1/events`, body(part))) done(part)
  })
}
