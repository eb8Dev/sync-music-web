import { useEffect, useRef } from 'react'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const CRUISE = { idle: 0.35, busy: 5.2, synced: 0 }

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)]
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(' ')})`
}

/** The loop from the icon. Two arrows chase each other and close into a ring once in sync. */
export default function Loop({ size, stroke = size * 0.1, mood = 'idle', kick = 0, a = '#ff5c97', b = '#3ba0ff', closed = '#b9e53c', children }) {
  const canvas = useRef(null)
  const body = useRef(null)
  const wake = useRef(() => {})
  const props = useRef({})
  const lastKick = useRef(kick)

  useEffect(() => {
    props.current = { size, stroke, mood, a, b, closed }
    if (kick !== lastKick.current && body.current) body.current.velocity += 9
    lastKick.current = kick
    wake.current()
  })

  useEffect(() => {
    const p = (body.current = { angle: -0.5, velocity: 0, closure: props.current.mood === 'synced' ? 1 : 0, speed: 0 })
    const el = canvas.current
    let frame = 0
    let last = 0
    const draw = () => {
      const { size, stroke, a, b, closed } = props.current
      const dpr = window.devicePixelRatio || 1
      const px = Math.round(size * dpr)
      if (el.width !== px) el.width = el.height = px
      const c = el.getContext('2d')
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
      c.clearRect(0, 0, size, size)
      const t = Math.min(1, Math.max(0, p.closure))
      const head = stroke * 2.1 * (1 - t)
      const r = size / 2 - Math.max(head, stroke) / 2 - 1
      const gap = ((stroke * 1.9) / r) * (1 - t)
      const sweep = Math.PI - gap - (head * 0.9) / r + (t === 1 ? 0.03 : 0)
      c.lineWidth = stroke
      for (const [start, color] of [[p.angle, a], [p.angle + Math.PI, b]]) {
        c.strokeStyle = c.fillStyle = mix(color, closed, 1 - (1 - t) ** 2)
        c.beginPath()
        c.arc(size / 2, size / 2, r, start, start + sweep)
        c.stroke()
        if (head < 0.5) continue
        const end = start + sweep
        const [x, y] = [Math.cos(end), Math.sin(end)]
        const tuck = Math.min(1.5, stroke * 0.1) // hides the seam between arc and head
        const [bx, by] = [size / 2 + x * r + y * tuck, size / 2 + y * r - x * tuck]
        c.beginPath()
        c.moveTo(bx + (x * head) / 2, by + (y * head) / 2)
        c.lineTo(bx - y * head * 0.95, by + x * head * 0.95)
        c.lineTo(bx - (x * head) / 2, by - (y * head) / 2)
        c.fill()
      }
    }
    const step = (now) => {
      const dt = Math.min((now - (last || now)) / 1000, 1 / 30)
      last = now
      const { mood } = props.current
      p.velocity += (CRUISE[mood] - p.velocity) * (1 - Math.exp(-dt * 3.2))
      p.angle = (p.angle + p.velocity * dt) % (Math.PI * 2)
      const target = mood === 'synced' ? 1 : 0
      p.speed += ((target - p.closure) * 170 - p.speed * 15) * dt
      p.closure += p.speed * dt
      const rest = mood === 'synced' && Math.abs(p.velocity) < 0.01 && Math.abs(p.closure - 1) < 0.002 && Math.abs(p.speed) < 0.01
      if (rest) p.closure = 1
      draw()
      frame = rest ? 0 : requestAnimationFrame(step)
    }
    wake.current = () => {
      if (reduced()) {
        p.closure = props.current.mood === 'synced' ? 1 : 0
        draw()
      } else if (!frame) {
        last = 0
        frame = requestAnimationFrame(step)
      }
    }
    draw()
    wake.current()
    return () => {
      cancelAnimationFrame(frame)
      wake.current = () => {}
    }
  }, [])

  return (
    <div className="loop" style={{ width: size, height: size }}>
      <canvas ref={canvas} aria-hidden="true" />
      {children}
    </div>
  )
}
