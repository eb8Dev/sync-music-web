import { nameFor } from './cast'
import { drawCharacter } from './draw'

// The party as a ten-second clip for stories. The app has the same film in lib/brand/film.dart and
// the same tune in lib/core/beat.dart.

export const SECONDS = 10
const [W, H] = [360, 640]
const CUTS = [0, 2, 5, 7]
const PAINTS = ['#3ba0ff', '#ff5c97', '#b9e53c', '#ffb627', '#a982ff']
const [INK, TEXT, SOFT] = ['#150a26', '#f7f2ff', '#c3b4dc']
const TYPES = ['video/mp4;codecs=avc1.4d002a,mp4a.40.2', 'video/mp4;codecs=avc1.42E01F,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm']

const clamp = (x) => Math.min(1, Math.max(0, x))
const enter = (x) => 1 - (1 - clamp(x)) ** 4
const between = (x) => (clamp(x) < 0.5 ? 4 * clamp(x) ** 3 : 1 - (2 - 2 * clamp(x)) ** 3 / 2)
const back = (x) => 1 + 2.7 * (clamp(x) - 1) ** 3 + 1.7 * (clamp(x) - 1) ** 2

const type = () => TYPES.find((t) => MediaRecorder.isTypeSupported(t))
export const canFilm = () => typeof MediaRecorder !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream && !!type()

export async function makeFilm(recap, theme) {
  const logo = new Image()
  logo.src = '/logo.png'
  await Promise.all([logo.decode(), document.fonts.load('850 40px Anybody'), document.fonts.load('650 20px Onest')])
  return new Film(recap, theme, logo)
}

class Film {
  constructor(recap, theme, logo) {
    const faces = recap.crowd?.length ? recap.crowd.map((p) => p.avatar) : [recap.topDj?.avatar, recap.bestGuesser?.avatar, '🎧'].filter(Boolean)
    Object.assign(this, { recap, logo, crowd: faces.map(nameFor), one: PAINTS[theme % 5], two: PAINTS[(theme + 3) % 5] })
  }

  paint(ctx, t) {
    const scene = CUTS.findLastIndex((c) => t >= c)
    const since = t - CUTS[scene]
    ctx.setTransform(ctx.canvas.width / W, 0, 0, ctx.canvas.width / W, 0, 0)
    ctx.save()
    if (scene > 0 && since < 0.5) {
      this.#scene(ctx, scene - 1, t)
      // The next colour floods out from the crowd.
      ctx.beginPath()
      ctx.arc(W * (0.3 + 0.2 * scene), H - 40, enter(since / 0.5) * 760, 0, 7)
      ctx.clip()
    }
    this.#scene(ctx, scene, t)
    ctx.restore()
  }

  #scene(ctx, scene, t) {
    const { recap, crowd } = this
    const at = t - CUTS[scene]
    ctx.fillStyle = [this.one, '#231340', this.two, this.one][scene]
    ctx.fillRect(0, 0, W, H)
    if (recap.newYear) confetti(ctx, t, ctx.fillStyle)
    if (scene === 0) {
      // A dark stage, so both notes show on every colour.
      ctx.fillStyle = INK
      ctx.beginPath()
      ctx.arc(180, 210, 92 * enter(t / 0.5), 0, 7)
      ctx.fill()
      loop(ctx, 180, 210, 118, 26, t)
      const waiting = t < 0.45
      drawCharacter(ctx, 'Duo', { x: 180, y: 276, width: 230, clip: waiting ? 'Waiting' : t < 1.98 ? 'Synced' : 'Dancing', at: waiting ? t : t < 1.98 ? t - 0.45 : t })
      say(ctx, at, 0.15, recap.newYear ? `Hello ${recap.newYear},\nfrom ${recap.name}` : recap.name, { size: 38, y: 372 })
    } else if (scene === 1) {
      const n = String(Math.round(recap.songs * enter(at / 1.3)))
      const size = n.length > 2 ? 116 : 156
      ctx.save()
      ctx.translate(24, 88 + size)
      const beat = at < 1.3 ? 1 : 1 + (1 - ((at * 2) % 1)) ** 3 * 0.05
      ctx.scale(beat, beat)
      font(ctx, { size, weight: 900, stretch: 'extra-expanded', color: this.one })
      ctx.fillText(n, 0, -size * 0.14)
      ctx.restore()
      say(ctx, at, 0.35, recap.songs === 1 ? 'song,\nsame second' : 'songs,\nsame second', { size: 36, y: 284, color: TEXT })
      const line = `${recap.people} ${recap.people === 1 ? 'person' : 'people'}${recap.minutes ? `, ${recap.minutes} min` : ''}${recap.reactions ? `, ${recap.reactions} ${recap.topEmoji || 'reactions'}` : ''}`
      say(ctx, at, 0.75, line, { size: 19, y: 374, color: SOFT, body: true })
    } else if (scene === 2) {
      const title = recap.topTrack?.title
      say(ctx, at, 0.1, title ? 'Song of the night' : 'Best company', { size: 19, y: 60, body: true })
      say(ctx, at, 0.2, title || recap.name, { size: 34, y: 92 })
      const dj = recap.topDj
      drawCharacter(ctx, dj ? nameFor(dj.avatar) : crowd[0], { x: 180, y: 470, width: 330, at: t, sinceJump: (((at - 0.5) % 1) + 1) % 1 })
      if (dj) say(ctx, at, 0.5, `${dj.name} had the aux`, { size: 25, y: 520 })
    } else {
      say(ctx, at, 0.1, recap.newYear ? `Same second.\nHappy ${recap.newYear}!` : 'Same song.\nSame second.', { size: 36, y: 64 })
      const p = enter((at - 0.6) / 0.45)
      if (p > 0) ctx.drawImage(this.logo, 46 - 23 * p, 178 - 23 * p, 46 * p, 46 * p)
      say(ctx, at, 0.7, 'Sync Music', { size: 24, y: 166, x: 78 })
      say(ctx, at, 0.9, 'Free, on Android and in any browser', { size: 16, y: 214, body: true })
    }
    if (scene !== 2) this.#people(ctx, t, scene === 3 ? back(at / 0.6) : 0)
  }

  /** The crowd peeks over the bottom edge, and stands up for the finale. */
  #people(ctx, t, up) {
    const big = this.crowd.length < 3 ? 1.5 : 1
    const row = (who, y, width, shift) =>
      who.forEach((name, i) => drawCharacter(ctx, name, { x: 180 + (i - (who.length - 1) / 2) * (up > 0 ? 80 + 40 * (big - 1) * 2 * up : 80), y, width, at: t, sinceJump: up > 0 ? (((t - i * 0.5 - shift) % 2) + 2) % 2 : 9 }))
    if (up > 0) row(this.crowd.slice(4, 8), 700 - 240 * up, 146, 0.25)
    row(this.crowd.slice(0, 4), 660 - 52 * up, 118 + (162 * big - 118) * up, 0)
  }

  /** Plays the film once on the canvas, with its sound, and returns the recording. */
  async record(canvas, onProgress) {
    const audio = new AudioContext()
    try {
      await audio.resume()
      const buffer = audio.createBuffer(1, SECONDS * audio.sampleRate, audio.sampleRate)
      makeBeat(buffer.getChannelData(0), audio.sampleRate)
      const sound = audio.createBufferSource()
      sound.buffer = buffer
      const out = audio.createMediaStreamDestination()
      sound.connect(out)

      const ctx = canvas.getContext('2d')
      this.paint(ctx, 0)
      const stream = new MediaStream([...canvas.captureStream(30).getVideoTracks(), ...out.stream.getAudioTracks()])
      const mime = type()
      const recorder = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6e6 })
      const parts = []
      recorder.ondataavailable = (e) => parts.push(e.data)
      const done = new Promise((resolve, reject) => {
        recorder.onstop = resolve
        recorder.onerror = (e) => reject(e.error || new Error('recording failed'))
      })
      recorder.start(1000)
      const zero = audio.currentTime + 0.05
      sound.start(zero)
      await new Promise((resolve) => {
        const step = () => {
          const t = Math.max(0, audio.currentTime - zero)
          if (t >= SECONDS) return resolve()
          this.paint(ctx, t)
          onProgress(t / SECONDS)
          requestAnimationFrame(step)
        }
        step()
      })
      recorder.stop()
      await done
      stream.getTracks().forEach((t) => t.stop())
      const kind = mime.split(';')[0]
      return new File(parts, `sync-music-recap.${kind.split('/')[1]}`, { type: kind })
    } finally {
      audio.close()
    }
  }
}

function font(ctx, { size, weight = 850, stretch = 'semi-expanded', color = INK, body = false }) {
  ctx.font = body ? `650 ${size}px Onest, sans-serif` : `${weight} ${size}px Anybody, sans-serif`
  ctx.fontStretch = body ? 'normal' : stretch
  ctx.letterSpacing = body ? '0px' : `${-size * 0.015}px`
  ctx.fillStyle = color
  ctx.textBaseline = 'alphabetic'
}

/** Slides words up into place, `after` seconds into the scene. */
function say(ctx, t, after, text, { x = 24, y, lines = 3, ...style }) {
  const p = enter((t - after) / 0.45)
  if (p === 0) return
  font(ctx, style)
  const room = W - x - 20
  const out = []
  for (const part of text.split('\n')) {
    let line = ''
    for (const word of part.split(' ')) {
      const longer = line ? `${line} ${word}` : word
      if (line && ctx.measureText(longer).width > room) {
        out.push(line)
        line = word
      } else line = longer
    }
    out.push(line)
  }
  if (out.length > lines) out.splice(lines - 1, out.length, `${out[lines - 1]}…`)
  const height = style.size * (style.body ? 1.35 : 1.02)
  const total = out.length * height
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, y - 6, W, total + 14)
  ctx.clip()
  out.forEach((line, i) => ctx.fillText(line, x, y + style.size * (style.body ? 1 : 0.86) + i * height + (1 - p) * (total + 14), room))
  ctx.restore()
}

/** Paper falling in every colour but the one behind it. */
function confetti(ctx, t, behind) {
  const colors = [...PAINTS, TEXT].filter((c) => c !== behind)
  for (let i = 0; i < 46; i++) {
    const speed = 70 + ((i * 23.7) % 60)
    ctx.save()
    ctx.translate(((i * 83) % 360) + Math.sin(t * 2 + i) * 14, ((((i * 131.3) % 700) + t * speed) % 700) - 30)
    ctx.rotate(t * (1 + (i % 3)) + i)
    ctx.scale(1, Math.abs(Math.cos(t * 5 + i)) * 0.8 + 0.2)
    ctx.fillStyle = colors[i % colors.length]
    ctx.fillRect(-5, -7, 10, 14)
    ctx.restore()
  }
}

/** Two arrows chase each other and close into a ring as the notes land together. */
function loop(ctx, x, y, radius, stroke, t) {
  const close = between((t - 1) / 0.4)
  const head = stroke * 2.1 * (1 - close)
  const gap = ((stroke * 1.9) / radius) * (1 - close)
  const reach = (head * 0.9) / radius
  const angle = 5.2 * Math.min(t, 1.4) - 0.6
  const mix = (a, b) => Math.round(a + (b - a) * close)
  const colors = [`rgb(${mix(247, 21)} ${mix(242, 10)} ${mix(255, 38)})`, INK]
  colors.forEach((color, i) => {
    const start = angle + i * Math.PI
    const end = start + Math.PI - gap - reach + (close === 1 ? 0.03 : 0)
    ctx.strokeStyle = ctx.fillStyle = color
    ctx.lineWidth = stroke
    ctx.lineCap = 'butt'
    ctx.beginPath()
    ctx.arc(x, y, radius, start, end)
    ctx.stroke()
    if (head < 0.5) return
    const [ox, oy] = [Math.cos(end - 0.01), Math.sin(end - 0.01)]
    const [bx, by] = [x + ox * radius, y + oy * radius]
    ctx.beginPath()
    ctx.moveTo(bx + (ox * head) / 2, by + (oy * head) / 2)
    ctx.lineTo(bx - oy * head * 0.95, by + ox * head * 0.95)
    ctx.lineTo(bx - (ox * head) / 2, by - (oy * head) / 2)
    ctx.fill()
  })
}

/** 120 beats a minute, the beat the characters dance to. Made from scratch, so it's ours. */
function makeBeat(mix, rate) {
  const voice = (at, length, wave) => {
    const start = Math.round(at * rate)
    for (let i = 0; i < length * rate && start + i < mix.length; i++) mix[start + i] += wave(i / rate)
  }
  const noise = () => Math.random() * 2 - 1
  const hz = (semitones) => 440 * 2 ** (semitones / 12)
  const triangle = (phase) => 4 * Math.abs(phase - Math.floor(phase + 0.5)) - 1
  const chords = [[-12, -9, -5, 0], [-16, -12, -9, -4], [-9, -5, -2, 3], [-14, -10, -7, -2]] // A minor, F, C, G
  for (let beat = 0; beat < SECONDS * 2; beat++) {
    const at = beat / 2
    const chord = chords[Math.floor(beat / 4) % 4]
    if (beat >= 4) {
      voice(at, 0.3, (t) => Math.sin(2 * Math.PI * (45 * t + (110 / 28) * (1 - Math.exp(-28 * t)))) * Math.exp(-9 * t) * 0.85)
      let last = 0
      voice(at + 0.25, 0.08, (t) => {
        const now = noise()
        const high = now - last
        last = now
        return high * Math.exp(-60 * t) * 0.12
      })
      if (beat % 2) voice(at, 0.18, (t) => noise() * Math.exp(-24 * t) * 0.26)
      const low = hz(chord[0] - 24)
      voice(at + 0.25, 0.22, (t) => triangle(low * t) * (1 - t / 0.22) * 0.34)
    }
    for (let half = 0; half < 2; half++) {
      const note = hz(chord[(beat * 2 + half) % 4] + (beat % 4 === 3 ? 12 : 0))
      voice(at + half * 0.25, 0.4, (t) => triangle(note * t) * Math.exp(-7 * t) * Math.min(1, t * 400) * 0.2)
    }
  }
  for (let i = 0; i < mix.length; i++) {
    const x = mix[i] * Math.min(1, (mix.length - i) / (0.35 * rate))
    mix[i] = Math.max(-1, Math.min(1, (x / (1 + Math.abs(x) * 0.35)) * 0.92))
  }
}
