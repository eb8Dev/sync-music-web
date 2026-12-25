import { useEffect, useRef } from 'react'
import { ART } from '../lib/cast'

const PROPS = ['x', 'y', 'r', 'sx', 'sy', 'o', 't0', 't1']
const REST = [0, 0, 0, 1, 1, 1, 0, 0]
const CLIPS = { idle: 'Idle', dancing: 'Dancing', asleep: 'Asleep', waiting: 'Waiting', synced: 'Synced' }
const BLEND = 0.35
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The y of a CSS-style cubic bezier at time x. */
function bezier([x1, y1, x2, y2], x) {
  let lo = 0
  let hi = 1
  let t = x
  for (let i = 0; i < 14; i++) {
    const at = 3 * x1 * t * (1 - t) ** 2 + 3 * x2 * t * t * (1 - t) + t ** 3
    if (at < x) lo = t
    else hi = t
    t = (lo + hi) / 2
  }
  return 3 * y1 * t * (1 - t) ** 2 + 3 * y2 * t * t * (1 - t) + t ** 3
}

function valueAt(keys, frame) {
  if (frame <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]
    if (frame >= b[0]) continue
    const [start, value, ...ease] = keys[i - 1]
    if (ease.length === 1) return value // held until the next key
    const t = (frame - start) / (b[0] - start)
    return value + (b[1] - value) * (ease.length ? bezier(ease, t) : t)
  }
  return keys.at(-1)[1]
}

const prepared = {}
function prepare(name) {
  if (prepared[name]) return prepared[name]
  const { w, h, root, anims } = ART[name]
  const rest = []
  const part = (m) => {
    const values = PROPS.map((p, i) => m[p] ?? REST[i])
    if (m.id != null) values.forEach((v, i) => (rest[m.id * 8 + i] = v))
    return { ...m, values, path: m.d && new Path2D(m.d), c: (m.c || []).map(part) }
  }
  const parts = root.map(part)
  const clips = Object.fromEntries(
    Object.entries(anims).map(([k, a]) => [k, { ...a, tracks: a.tracks.map(([id, prop, keys]) => [id * 8 + PROPS.indexOf(prop), keys]) }]),
  )
  return (prepared[name] = { w, h, parts, rest, clips })
}

function sample({ clips }, name, seconds, pose) {
  const c = clips[name]
  const frame = c.loop ? (seconds * 60) % c.frames : Math.min(seconds * 60, c.frames)
  for (const [channel, keys] of c.tracks) pose[channel] = valueAt(keys, frame)
}

function paint(ctx, part, pose) {
  const [v, o] = part.id == null ? [part.values, 0] : [pose, part.id * 8]
  const [x, y, r, sx, sy, alpha, from, to] = v.slice(o, o + 8)
  if (!sx || !sy || alpha <= 0) return
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(r)
  ctx.scale(sx, sy)
  ctx.globalAlpha = Math.min(1, alpha)
  if (part.f) {
    ctx.fillStyle = part.f
    ctx.fill(part.path)
  }
  if (part.s) {
    ctx.strokeStyle = part.s
    ctx.lineWidth = part.w
    ctx.lineCap = part.cap === 'round' ? 'round' : 'butt'
    ctx.lineJoin = 'round'
    if (part.path) ctx.stroke(part.path)
    else if (to > from) {
      ctx.beginPath()
      for (const [ax, ay, bx, by] of part.rays) {
        ctx.moveTo(ax + (bx - ax) * from, ay + (by - ay) * from)
        ctx.lineTo(ax + (bx - ax) * to, ay + (by - ay) * to)
      }
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 1
  for (const c of part.c) paint(ctx, c, pose)
  ctx.restore()
}

/**
 * One character. Dancing follows the clock, not the moment it appeared, so a whole crowd moves on
 * the same beat, on every screen. Change `hype` to make it jump. `still` draws a single frame.
 */
export default function Character({ name, width, mood = 'idle', hype = 0, still = false, className = '' }) {
  const canvas = useRef(null)
  const live = useRef(null)
  const { w, h } = ART[name]
  const height = (width * h) / w

  useEffect(() => {
    const art = prepare(name)
    const now = Date.now() / 1000
    const s = (live.current ??= { offset: Math.random() * 5, hype, hypeAt: -10 })
    if (s.name !== name) Object.assign(s, { name, mood, pose: [...art.rest], from: [...art.rest], moodAt: mood === 'synced' ? now : -10 })
    else if (s.mood !== mood) Object.assign(s, { mood, from: [...s.pose], moodAt: now })
    if (s.hype !== hype) Object.assign(s, { hype, hypeAt: now })

    const el = canvas.current
    const ctx = el.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 3)
    const [px, py] = [Math.round(width * dpr), Math.round(height * dpr)]
    if (el.width !== px || el.height !== py) {
      el.width = px
      el.height = py
    }
    const draw = () => {
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, el.width, el.height)
      ctx.scale(el.width / art.w, el.width / art.w)
      for (const part of art.parts) paint(ctx, part, s.pose)
    }
    if (still || reduced()) {
      sample(art, CLIPS[mood], 0, s.pose)
      draw()
      return
    }
    let frame = 0
    const step = () => {
      const t = Date.now() / 1000
      const since = t - s.moodAt
      if (mood === 'synced' && since * 60 < art.clips.Synced.frames) sample(art, 'Synced', since, s.pose)
      else if (mood === 'synced' || mood === 'dancing') sample(art, 'Dancing', t, s.pose)
      else sample(art, CLIPS[mood], t + s.offset, s.pose)
      if (since < BLEND) {
        const k = since / BLEND
        const e = k < 0.5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2
        s.pose.forEach((v, i) => (s.pose[i] = s.from[i] + (v - s.from[i]) * e))
      }
      if (art.clips.Hype) sample(art, 'Hype', t - s.hypeAt, s.pose)
      draw()
    }
    const loop = () => {
      step()
      frame = requestAnimationFrame(loop)
    }
    step()
    // Nobody pays for characters that are scrolled out of view.
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame)
      if (e.isIntersecting) frame = requestAnimationFrame(loop)
    })
    seen.observe(el)
    return () => {
      seen.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [name, width, height, mood, hype, still])

  return <canvas ref={canvas} className={`character ${className}`} style={{ width, height }} aria-hidden="true" />
}
