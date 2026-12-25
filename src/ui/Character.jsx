import { useEffect, useRef } from 'react'
import { ART } from '../lib/cast'
import { paint, prepare, sample } from '../lib/draw'

const CLIPS = { idle: 'Idle', dancing: 'Dancing', asleep: 'Asleep', waiting: 'Waiting', synced: 'Synced' }
const BLEND = 0.35
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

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
