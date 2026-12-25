import { io } from 'socket.io-client'
import { EARNED, hasFace } from './cast.js'
import { startsYear } from './season.js'
import { ServerClock } from './sync.js'

export const SERVER = (import.meta.env?.VITE_SERVER_URL || 'https://sync-music-api.yellowmeadow-dd4d2683.centralindia.azurecontainerapps.io').replace(/\/$/, '')

export class CommandError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

const blank = { phase: 'none', room: null, chat: [], message: null, recap: null, countdownEndsAt: null, reveal: null, guess: null }

/** One party, held outside React. The server owns the state; this keeps a copy and sends commands. */
export class Party {
  state = { ...blank, me: { friends: 0, weeks: 0, best: 0 }, crews: [], earned: null }
  clock = new ServerClock()
  #listeners = new Set()
  #reactions = new Set()
  #timers = {}
  #lines = 0
  #attempt = 0

  constructor({ identity, socket } = {}) {
    this.identity = identity
    this.socket = socket || io(SERVER, { autoConnect: false, transports: ['websocket', 'polling'] })
    const on = (event, f) => this.socket.on(event, f)
    on('connect', () => {
      this.clock.reset()
      this.#ping()
      this.hello()
      if (this.state.room && ['live', 'reconnecting'].includes(this.state.phase)) this.#rejoin(this.state.room.id)
    })
    on('disconnect', () => this.state.phase === 'live' && this.#set({ phase: 'reconnecting' }))
    on('PARTY_STATE', (s) => this.#snapshot(s))
    on('PARTY_PATCH', (p) => this.#patch(p))
    on('PARTY_ENDED', (e) => this.#finish('ended', e?.message || 'The party is over.', e?.recap))
    on('KICKED', (message) => this.#finish('kicked', String(message)))
    on('REPLACED', () => this.#finish('kicked', 'You joined from somewhere else, so this one stopped.'))
    on('CHAT_MESSAGE', (line) => this.#say(line))
    on('INFO', (text) => this.#say({ id: `i${this.#lines++}`, text: String(text) }))
    on('REACTION', (r) => this.#react(r.emoji, r.uid))
    on('COUNTDOWN', ({ ms }) => {
      this.#set({ countdownEndsAt: this.clock.now() + ms })
      this.#later('countdown', ms + 1500, () => this.#set({ countdownEndsAt: null }))
    })
    on('PROGRESS', (p) => this.#progress(p))
    on('REVEAL', (reveal) => {
      this.#set({ reveal })
      this.#later('reveal', 6000, () => this.#set({ reveal: null }))
    })
  }

  subscribe = (f) => {
    this.#listeners.add(f)
    return () => this.#listeners.delete(f)
  }
  get = () => this.state
  onReaction = (f) => {
    this.#reactions.add(f)
    return () => this.#reactions.delete(f)
  }

  #set(change) {
    this.state = { ...this.state, ...change }
    this.#listeners.forEach((f) => f())
  }
  #progress(me) {
    const before = this.state.me
    const known = this.state.known
    const face = known && Object.keys(EARNED).find((f) => !hasFace(before, f) && hasFace(me, f))
    this.#set({ me, known: true, ...(face && { earned: face }) })
  }
  /** Gets crews and progress. The page works without them. */
  hello = async () => {
    try {
      const { progress, crews } = await this.#emit('HELLO', { userId: this.identity().userId })
      this.#progress(progress)
      this.#set({ crews })
    } catch {
      // The next connection tries again.
    }
  }
  gotIt = () => this.#set({ earned: null })
  #later(name, ms, f) {
    clearTimeout(this.#timers[name])
    this.#timers[name] = setTimeout(f, ms)
  }
  #react(emoji, uid) {
    this.#reactions.forEach((f) => f(emoji, uid))
  }
  /** A year just began, right on the beat: everyone jumps and the room fills up. */
  #celebrate(left = 36) {
    if (!left || !this.state.room) return
    const people = this.state.room.members
    this.#react(['🎆', '🎉', '🥂', '✨'][left % 4], people[left % people.length]?.userId)
    this.#later('celebrate', 220, () => this.#celebrate(left - 1))
  }
  #say(line) {
    if (this.state.room) this.#set({ chat: [...this.state.chat, line].slice(-200) })
  }

  // ---- State from the server ----
  #snapshot(s) {
    const joining = this.state.phase === 'joining'
    if (!joining && this.state.room?.id !== s.id) return
    if (!this.clock.samples.length && s.serverTime) this.clock.offset = s.serverTime - this.clock.local()
    this.#set({
      ...blank,
      phase: 'live',
      room: s,
      chat: joining || !this.state.chat.length ? s.chat || [] : this.state.chat,
      guess: this.state.guess,
    })
  }
  #patch(p) {
    const { room, phase } = this.state
    if (!room || phase !== 'live' || p.rev <= room.rev) return
    if (p.rev > room.rev + 1) return void this.send('RESYNC').catch(() => {})
    const next = { ...room, ...p }
    if (room.startsAt && next.playback.isPlaying && startsYear(new Date(room.startsAt))) this.#celebrate()
    this.#set(next.playback.isPlaying ? { room: next, countdownEndsAt: null } : { room: next })
  }
  #finish(phase, message, recap = null) {
    if (!this.state.room) return
    this.#set({ ...blank, phase, room: this.state.room, message, recap })
    // After a proper end, stay a while: the last song may have earned them something.
    if (phase !== 'ended') this.socket.disconnect()
  }

  // ---- Talking to the server ----
  #emit(event, data) {
    return new Promise((resolve, reject) => {
      if (!this.socket.connected) return reject(new CommandError('OFFLINE', "You're offline. Reconnecting."))
      this.socket.timeout(8000).emit(event, data, (err, reply) => {
        if (err) reject(new CommandError('TIMEOUT', 'The server took too long. Try again.'))
        else if (reply?.ok === false) reject(new CommandError(reply.code, reply.message))
        else resolve(reply)
      })
    })
  }
  send = (event, data = {}) => this.#emit(event, { partyId: this.state.room?.id, ...data })

  async #ping() {
    if (!this.socket.connected) return
    this.#later('ping', this.clock.settled ? 15000 : 700, () => this.#ping())
    const sentAt = this.clock.local()
    try {
      const { serverTime } = await this.#emit('PING', sentAt)
      this.clock.add(sentAt, serverTime)
    } catch {
      // The next one will do.
    }
  }

  async #rejoin(partyId) {
    try {
      await this.#emit('JOIN_PARTY', { ...this.identity(), v: 2, partyId })
    } catch (e) {
      if (this.state.phase !== 'reconnecting') return
      if (e.code === 'PARTY_NOT_FOUND') this.#finish('ended', 'The party wrapped up while you were away.')
      else if (e.code === 'KICK_COOLDOWN' || e.code === 'BANNED') this.#finish('kicked', e.message)
      else this.#later('rejoin', 3000, () => this.state.phase === 'reconnecting' && this.socket.connected && this.#rejoin(partyId))
    }
  }

  async #enter(event, data) {
    if (this.state.phase === 'joining') return
    const attempt = ++this.#attempt
    this.#set({ ...blank, phase: 'joining' })
    try {
      await this.#connect()
      if (attempt !== this.#attempt) return
      await this.#emit(event, { ...data, ...this.identity(), v: 2 })
    } catch (e) {
      if (attempt !== this.#attempt) return
      this.#set(blank)
      throw e
    }
  }
  /** A sleeping free server can take most of a minute to wake up. */
  #connect() {
    if (this.socket.connected) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.socket.off('connect', done)
        reject(new CommandError('OFFLINE', "Can't reach the party server. Check your connection and try again."))
      }, 75000)
      const done = () => {
        clearTimeout(timer)
        resolve()
      }
      this.socket.once('connect', done)
      this.warmUp()
    })
  }

  /** Connecting again while the first try is opening says hello twice, and the server hangs up. */
  warmUp = () => {
    if (!this.socket.active) this.socket.connect()
  }
  create = (name, crewId) => this.#enter('CREATE_PARTY', { name, crewId })
  /** `from` is whoever sent the link. */
  join = (partyId, from) => this.#enter('JOIN_PARTY', { partyId, from })
  leave = () => {
    this.#attempt++
    if (this.socket.connected) this.socket.emit('LEAVE_PARTY', {})
    this.#set(blank)
  }
  react = (emoji) => {
    this.#react(emoji, this.state.room?.you)
    this.send('SEND_REACTION', { emoji }).catch(() => {})
  }
  guess = async (trackId, uid) => {
    await this.send('GUESS', { trackId, uid })
    this.#set({ guess: { trackId, uid } })
  }
  dispose = () => {
    this.leave()
    Object.values(this.#timers).forEach(clearTimeout)
    this.socket.disconnect()
  }
}

/** Everything the screens derive from a room. */
export function view(room) {
  const { queue, playback, members, settings, you } = room
  const me = members.find((m) => m.userId === you)
  const isHost = !!me?.isHost
  return {
    isHost,
    canControl: isHost || settings.guestControls,
    canAdd: isHost || settings.guestQueueing,
    current: queue[playback.currentIndex] || null,
    upcoming: queue.slice(playback.currentIndex + 1),
    inLobby: !playback.isPlaying && !playback.currentIndex && !playback.elapsed,
  }
}

export const positionAt = (playback, now) => (playback.isPlaying ? Math.max(0, now - playback.startedAt) : playback.elapsed)

async function getJson(url) {
  let res
  try {
    res = await fetch(SERVER + url)
  } catch {
    throw new CommandError('OFFLINE', "Can't reach the party server. Check your connection.")
  }
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new CommandError(body.code || 'FAILED', body.message || 'That didn’t work. Try again.')
  return body
}
export const preview = (code) => getJson(`/api/v1/parties/${code}`)
export const search = (q) => getJson(`/api/v1/search?q=${encodeURIComponent(q)}`).then((r) => r.results)
export const lookup = (url) => getJson(`/api/v1/videos?url=${encodeURIComponent(url)}`)
