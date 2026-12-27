import { useEffect, useRef } from 'react'

const PAINTS = [[59, 160, 255], [255, 92, 151], [185, 229, 60], [255, 182, 39], [169, 130, 255]]
const INK = [21, 10, 38]
const RAYS = 13
const rgb = (c) => `rgb(${c.map(Math.round).join(' ')})`
const shadeOf = (c) => c.map((v, i) => v * 0.87 + INK[i] * 0.13)
/** The same "random" number for the same i, a little like an unsteady hand. */
const rough = (i, drawing) => {
  const v = Math.sin(i * 12.9898 + drawing * 78.233) * 43758.5453
  return v - Math.floor(v) - 0.5
}
const overshoot = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2

/**
 * The room as a dance floor, cut from paper: rays in two shades of one colour that snap round on
 * every beat, and a new colour that bursts out from behind the crowd with every bar. The app draws
 * the same in lib/brand/lights.dart.
 *
 * Fast flashing can cause seizures, so nothing here flashes: the two shades are close, and the big
 * change comes once every two seconds. Keep it that way. With reduced motion nothing moves at all.
 */
export default function Lights({ theme, playing }) {
  const canvas = useRef(null)
  useEffect(() => {
    const el = canvas.current
    const ctx = el.getContext('2d')
    const moves = playing && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    const burst = (x, y, reach, paper, turn, drawing) => {
      ctx.fillStyle = rgb(paper)
      ctx.fillRect(0, 0, el.clientWidth, el.clientHeight)
      const at = (edge) => {
        const a = ((turn + edge) * Math.PI) / RAYS + rough(edge % (RAYS * 2), drawing) * 0.035
        return [x + Math.cos(a) * reach, y + Math.sin(a) * reach]
      }
      ctx.fillStyle = rgb(shadeOf(paper))
      ctx.beginPath()
      for (let i = 0; i < RAYS; i++) {
        ctx.moveTo(x, y)
        ctx.lineTo(...at(i * 2))
        ctx.lineTo(...at(i * 2 + 1))
        ctx.closePath()
      }
      ctx.fill()
    }
    const draw = () => {
      const [w, h] = [el.clientWidth, el.clientHeight]
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(h * dpr)) [el.width, el.height] = [Math.round(w * dpr), Math.round(h * dpr)]
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const beats = moves ? Date.now() / 500 : 4 // the characters dance to the same clock
      const bar = moves ? Math.floor(beats / 4) % 5 : 0
      const drawing = moves ? Math.floor(beats * 2) % 3 : 0
      // Hits the beat fast, then holds still until the next one.
      const turn = (Math.floor(beats) + overshoot(Math.min(1, (beats % 1) / 0.35))) % (RAYS * 2)
      const crowd = el.parentElement.querySelector('.crowd, .ring')?.getBoundingClientRect()
      const own = el.getBoundingClientRect()
      const [x, y] = crowd?.height ? [crowd.left + crowd.width / 2 - own.left, crowd.top + crowd.height / 2 - own.top] : [w / 2, h * 0.56]
      const reach = Math.max(w, h) * 1.3
      const grown = moves ? Math.min(1, (beats % 4) / 1.1) : 1
      ctx.save()
      if (grown < 1) {
        burst(x, y, reach, PAINTS[(theme + bar + 4) % 5], turn, drawing)
        const radius = grown ** 3 * reach * 0.95 + 20
        ctx.beginPath()
        for (let i = 0; i < 36; i++) {
          const r = radius * (1 + rough(i, drawing) * 0.07)
          ctx.lineTo(x + Math.cos((i * Math.PI) / 18) * r, y + Math.sin((i * Math.PI) / 18) * r)
        }
        ctx.closePath()
        Object.assign(ctx, { strokeStyle: rgb(INK), lineWidth: 12, lineJoin: 'round' })
        ctx.stroke()
        ctx.clip()
      }
      burst(x, y, reach, PAINTS[(theme + bar) % 5], turn, drawing)
      ctx.restore()
      if (moves) frame = requestAnimationFrame(draw)
    }
    draw()
    // A resize only needs a new picture when nothing is moving; otherwise the next frame does it.
    const resized = () => !moves && draw()
    window.addEventListener('resize', resized)
    return () => {
      window.removeEventListener('resize', resized)
      cancelAnimationFrame(frame)
    }
  }, [theme, playing])
  return <canvas ref={canvas} className="lights" aria-hidden="true" />
}
