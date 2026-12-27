import { ART, STICKERS } from './cast'
import { paint, prepare, sample } from './draw'

/** Plays a sticker on a canvas. Returns what stops it. */
export function play(canvas, emoji, size) {
  const name = STICKERS[emoji] || emoji // or one of our drawings by name
  const art = prepare(name)
  const pose = [...art.rest]
  const ctx = canvas.getContext('2d')
  const px = Math.round(size * Math.min(window.devicePixelRatio || 1, 3))
  canvas.width = canvas.height = px
  canvas.style.width = canvas.style.height = `${size}px`
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  let frame = 0
  let shown = -1
  const draw = () => {
    if (!still) frame = requestAnimationFrame(draw)
    // They change ten times a second, like something drawn by hand.
    const step = Math.floor(Date.now() / 100)
    if (step === shown) return
    shown = step
    sample(art, 'Loop', still ? 0.4 : Date.now() / 1000, pose)
    ctx.setTransform(px / ART[name].w, 0, 0, px / ART[name].w, 0, 0)
    ctx.clearRect(0, 0, ART[name].w, ART[name].h)
    for (const part of art.parts) paint(ctx, part, pose)
  }
  draw()
  return () => cancelAnimationFrame(frame)
}
