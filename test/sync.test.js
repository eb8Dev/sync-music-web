import assert from 'node:assert/strict'
import test from 'node:test'
import { ServerClock, SyncEngine, TOLERANCE_MS } from '../src/lib/sync.js'

test('the clock trusts the fastest round trip', () => {
  let local = 1_000_000
  const clock = new ServerClock(() => local)
  for (const [there, back] of [[900, 100], [20, 24], [400, 30]]) {
    const sent = local
    local += there
    const server = local + 5000
    local += back
    clock.add(sent, server)
  }
  assert.ok(Math.abs(clock.now() - (local + 5000)) <= 3)
})

test('the engine learns what a seek costs and settles', () => {
  const engine = new SyncEngine()
  let lag = -5000
  let seeks = 0
  for (let now = 500; now <= 60000; now += 500) {
    const target = 60000 + now
    const to = engine.check(target, target + lag, now)
    if (to !== null) {
      seeks++
      lag = to - target - 900
    }
  }
  assert.ok(Math.abs(lag) <= TOLERANCE_MS && engine.inSync && seeks <= 4)
})

test('the engine backs off while an ad holds the video', () => {
  const engine = new SyncEngine()
  let seeks = 0
  for (let now = 0; now < 120000; now += 500) if (engine.check(90000 + now, 0, now) !== null) seeks++
  assert.ok(seeks < 8)
})
