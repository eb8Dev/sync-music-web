const listeners = new Set()
const tell = () => listeners.forEach((f) => f())
window.addEventListener('popstate', tell)

export const path = () => window.location.pathname
export const subscribe = (f) => {
  listeners.add(f)
  return () => listeners.delete(f)
}
export function go(to, { replace = false } = {}) {
  window.history[replace ? 'replaceState' : 'pushState'](null, '', to)
  tell()
}

/** Who sent the link this page was opened with, by their public id. */
export const inviter = () => window.location.search.match(/[?&]f=([0-9a-f]{16})(?:&|$)/)?.[1]

/** Finds a party code in a bare code or an invite link. */
export function parseCode(input) {
  const text = input.trim()
  const link = text.match(/(?:\/j\/|\/join\/|^syncmusic:\/\/(?:join\/)?)([a-z0-9]{6})(?:$|[/?#])/i)
  if (link) return link[1].toUpperCase()
  return /^[a-z0-9]{6}$/i.test(text) ? text.toUpperCase() : null
}
