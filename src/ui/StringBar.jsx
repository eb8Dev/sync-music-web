import { useEffect, useRef, useState } from 'react'

/** The progress bar is a guitar string: it hums while playing and gets plucked by reactions. */
export default function StringBar({ position, duration, playing, onReaction, onSeek, color = '#150a26', label = 'Song position' }) {
  const canvas = useRef(null)
  const live = useRef({})
  const sim = useRef({ time: 0, plucks: [] })
  const drag = useRef(null)
  const [value, setValue] = useState(0)

  useEffect(() => {
    live.current = { position, duration, playing, color, canSeek: !!onSeek }
  })
  useEffect(() => onReaction?.(() => sim.current.plucks.push(sim.current.time)), [onReaction])

  useEffect(() => {
    const el = canvas.current
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame
    let last = performance.now()
    let hum = 0
    let shown = -1
    const s = sim.current
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30)
      last = now
      s.time += dt
      const { position, duration, playing, color, canSeek } = live.current
      hum += ((playing && !still && drag.current === null ? 1 : 0) - hum) * (1 - Math.exp(-dt * 6))
      s.plucks = still ? [] : s.plucks.filter((t) => s.time - t < 1.4).slice(-6)
      const progress = drag.current ?? (duration ? Math.min(1, position() / duration) : 0)
      const whole = Math.round(progress * 100)
      if (whole !== shown) setValue((shown = whole))

      const w = el.clientWidth
      const h = el.clientHeight
      const dpr = window.devicePixelRatio || 1
      if (el.width !== Math.round(w * dpr)) {
        el.width = Math.round(w * dpr)
        el.height = Math.round(h * dpr)
      }
      const c = el.getContext('2d')
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, w, h)
      const mid = h / 2
      const head = w * progress
      c.lineWidth = 3.5
      c.lineCap = 'round'
      c.strokeStyle = c.fillStyle = color
      c.globalAlpha = 0.28
      c.beginPath()
      c.moveTo(head, mid)
      c.lineTo(w - 2, mid)
      c.stroke()
      c.globalAlpha = 1
      c.beginPath()
      c.moveTo(2, mid)
      for (let x = 2; x < head; x += 3) {
        const tied = Math.max(0, Math.min(1, Math.min(x, head - x) / 26))
        let swing = Math.sin(x * 0.11 - s.time * 5) * 3.2 * hum
        for (const start of s.plucks) {
          const age = s.time - start
          const front = head - age * 420
          swing += Math.sin((x - front) * 0.16) * 11 * Math.exp(-(((x - front) / 46) ** 2)) * Math.exp(-age * 1.8)
        }
        c.lineTo(x, mid + swing * tied)
      }
      c.lineTo(Math.max(2, head), mid)
      c.stroke()
      c.beginPath()
      c.ellipse(Math.min(w - 10, Math.max(10, head)), mid, canSeek ? 10 : 6, canSeek ? 7.5 : 6, 0, 0, Math.PI * 2)
      c.fill()
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [])

  const at = (e) => {
    const box = canvas.current.getBoundingClientRect()
    return Math.min(1, Math.max(0, (e.clientX - box.left) / box.width))
  }
  const seekable = !!onSeek && !!duration
  const events = seekable && {
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = at(e)
    },
    onPointerMove: (e) => {
      if (drag.current !== null) drag.current = at(e)
    },
    onPointerUp: () => {
      if (drag.current === null) return
      onSeek(drag.current * duration)
      setTimeout(() => (drag.current = null), 350)
    },
    onPointerCancel: () => (drag.current = null),
    onKeyDown: (e) => {
      const by = { ArrowLeft: -5000, ArrowRight: 5000 }[e.key]
      if (!by) return
      e.preventDefault()
      onSeek(Math.min(duration, Math.max(0, position() + by)))
    },
  }
  return (
    <canvas
      ref={canvas}
      className={seekable ? 'string can-seek' : 'string'}
      role={seekable ? 'slider' : 'progressbar'}
      tabIndex={seekable ? 0 : undefined}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      {...events}
    />
  )
}
