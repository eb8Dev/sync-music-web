import assert from 'node:assert/strict'
import test from 'node:test'
import { Party } from '../src/lib/party.js'

test('going in while the connection is opening does not connect twice', () => {
  // The server drops anyone who says hello twice.
  let connects = 0
  let arrive
  const socket = { connected: false, active: false, on() {}, once: (_, f) => (arrive = f), off() {}, disconnect() {}, connect: () => ((socket.active = true), connects++) }
  const party = new Party({ identity: () => ({}), socket })
  party.warmUp()
  party.create('Party').catch(() => {})
  assert.equal(connects, 1)
  party.dispose()
  arrive() // stops the wait for a slow server
})
