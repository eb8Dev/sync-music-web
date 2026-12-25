import { ART } from './cast'

// Draws our characters on a canvas.

const PROPS = ['x', 'y', 'r', 'sx', 'sy', 'o', 't0', 't1']
const REST = [0, 0, 0, 1, 1, 1, 0, 0]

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
export function prepare(name) {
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

export function sample({ clips }, name, seconds, pose) {
  const c = clips[name]
  const frame = c.loop ? (seconds * 60) % c.frames : Math.min(seconds * 60, c.frames)
  for (const [channel, keys] of c.tracks) pose[channel] = valueAt(keys, frame)
}

export function paint(ctx, part, pose) {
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

/** One moment of a character, for the recap video. Its feet stand at x, y. */
export function drawCharacter(ctx, name, { x, y, width, clip = 'Dancing', at, sinceJump = 9 }) {
  const art = prepare(name)
  const pose = [...art.rest]
  sample(art, clip, at, pose)
  if (art.clips.Hype) sample(art, 'Hype', Math.max(0, sinceJump), pose)
  ctx.save()
  ctx.translate(x - width / 2, y - width * (name === 'Duo' ? 310 / 480 : 196 / 240))
  ctx.scale(width / art.w, width / art.w)
  for (const part of art.parts) paint(ctx, part, pose)
  ctx.restore()
}
