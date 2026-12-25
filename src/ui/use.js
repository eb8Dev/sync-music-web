import { useEffect, useState } from 'react'

/** Short messages at the bottom of the screen. */
export function useToast() {
  const [toast, setToast] = useState(null)
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(t)
  }, [toast])
  const say = (text) => setToast({ text, at: Date.now() })
  /** Runs a command and shows the server's reason if it is refused. */
  const act = async (f) => {
    try {
      await f()
      return true
    } catch (e) {
      say(e.code ? e.message : 'That didn’t work. Try again.')
      return false
    }
  }
  return { act, say, toast }
}

export const time = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000))
  const [h, m] = [Math.floor(s / 3600), Math.floor((s % 3600) / 60)]
  const two = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${two(m)}:${two(s % 60)}` : `${m}:${two(s % 60)}`
}
