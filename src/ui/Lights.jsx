import { useEffect, useRef } from 'react'

const PAINTS = [[59, 160, 255], [255, 92, 151], [185, 229, 60], [255, 182, 39], [169, 130, 255]]
const LIGHT = [247, 242, 255]
const rgb = (c, a = 1) => `rgb(${c.map(Math.round).join(' ')} / ${a})`

/**
 * The room as a dance floor: beams swing, the paint changes every bar and a soft flash marks the
 * first beat. The app draws the same in lib/brand/lights.dart.
 *
 * Fast flashing can cause seizures, so there is one flash every two seconds and it stays faint.
 * Keep it well under three a second. With reduced motion nothing moves at all.
 */
export default function Lights({ theme, playing }) {
  const canvas = useRef(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    const moves = playing && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const draw = () => {
      const [w, h] = [el.clientWidth, el.clientHeight]
      if (el.width !== w || el.height !== h) [el.width, el.height] = [w, h]
      const beats = moves ? Date.now() / 500 : 1 // the characters dance to the same clock
      const inBar = beats % 4
      const bar = moves ? Math.floor(beats / 4) % 5 : 0
      const paint = (i) => PAINTS[(theme + i) % 5]
      const k = moves ? Math.min(1, inBar / 0.6) : 1
      ctx.fillStyle = rgb(paint(bar).map((v, i) => paint(bar + 4)[i] * (1 - k) + v * k))
      ctx.fillRect(0, 0, w, h)
      const wide = Math.min(w, h) * 0.17
      const glow = moves ? 0.42 + 0.16 * Math.exp(-(beats % 1) * 4) : 0.42
      for (let i = 0; i < 5; i++) {
        ctx.save()
        ctx.translate(w * (0.1 + 0.2 * i), -12)
        ctx.rotate(Math.sin((beats * Math.PI) / 4 + i * 1.3) * 0.55)
        ctx.fillStyle = i % 2 ? rgb(paint(bar + 1 + Math.floor(i / 2) * 2), glow) : rgb(LIGHT, glow * 0.6)
        ctx.beginPath()
        ctx.moveTo(-5, 0)
        ctx.lineTo(5, 0)
        ctx.lineTo(wide, h * 1.15)
        ctx.lineTo(-wide, h * 1.15)
        ctx.fill()
        ctx.restore()
      }
      // Spots from the mirror ball, drifting around the room.
      ctx.fillStyle = rgb(LIGHT, 0.4)
      for (let i = 0; i < 26; i++) {
        const x = ((i * 0.381966 + beats * (0.012 + 0.004 * (i % 3))) % 1.1) - 0.05
        const y = (((i * 0.618034 + 0.03 * Math.sin(beats * 0.4 + i)) % 1) + 1) % 1
        ctx.beginPath()
        ctx.ellipse(x * w, y * h, 4.5 + (i % 4) * 1.5, 3.5 + (i % 4), 0, 0, 7)
        ctx.fill()
      }
      if (moves) {
        ctx.fillStyle = `rgb(255 255 255 / ${0.32 * Math.exp(-inBar * 3.2)})`
        ctx.fillRect(0, 0, w, h)
        frame = requestAnimationFrame(draw)
      }
    }
    draw()
    window.addEventListener('resize', draw)
    return () => {
      window.removeEventListener('resize', draw)
      cancelAnimationFrame(frame)
    }
  }, [theme, playing])
  return <canvas ref={canvas} className="lights" aria-hidden="true" />
}
