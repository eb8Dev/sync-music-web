// The same clock and drift logic as the app (lib/core in sync_music). Keep the two in step.

/** Estimates the server's clock. The quickest round trip has the least guesswork in it. */
export class ServerClock {
  offset = 0
  samples = []
  constructor(local = Date.now) {
    this.local = local
  }
  now() {
    return this.local() + this.offset
  }
  get settled() {
    return this.samples.length >= 3
  }
  add(sentAt, serverTime) {
    const at = this.local()
    const rtt = at - sentAt
    if (rtt < 0 || rtt > 10000) return
    this.samples = [...this.samples, { rtt, offset: serverTime + rtt / 2 - at, at }].filter((s) => at - s.at < 120000).slice(-12)
    this.offset = this.samples.reduce((a, b) => (a.rtt <= b.rtt ? a : b)).offset
  }
  reset() {
    this.samples = []
  }
}

export const TOLERANCE_MS = 350
const COOLDOWN_MS = 4000

/** Decides when drift is worth a seek, and learns how much a seek costs on this machine. */
export class SyncEngine {
  lead = 250
  constructor() {
    this.reset()
  }
  reset() {
    this.lastSeek = -Infinity
    this.measuring = false
    this.misses = 0
    this.drift = null
  }
  get inSync() {
    return this.drift !== null && Math.abs(this.drift) <= TOLERANCE_MS
  }
  /** Returns where to seek to in ms, or null to leave the player alone. */
  check(target, actual, now) {
    const drift = (this.drift = actual - target)
    if (now - this.lastSeek < COOLDOWN_MS * 2 ** Math.min(this.misses, 3)) return null
    if (this.measuring) {
      this.measuring = false
      if (Math.abs(drift) < 3000) this.lead = Math.min(2500, Math.max(0, this.lead - drift * 0.7))
    }
    if (Math.abs(drift) <= TOLERANCE_MS) {
      this.misses = 0
      return null
    }
    this.misses++
    this.measuring = true
    this.lastSeek = now
    return target + this.lead
  }
}
