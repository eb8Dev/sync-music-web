import assert from 'node:assert/strict'
import test from 'node:test'
import { countdownText, newYearAhead, startsYear } from '../src/lib/season.js'

test('the countdown and the season match the app', () => {
  assert.deepEqual([200000, 7505, 65, 10, 1, -1].map((s) => countdownText(s * 1000)), ['2 days', '2:05:05', '1:05', '10', '1', '0'])
  assert.equal(newYearAhead(new Date(2026, 11, 26)), null)
  assert.deepEqual(newYearAhead(new Date(2026, 11, 30)), new Date(2027, 0, 1))
  assert.equal(startsYear(new Date(2027, 0, 1)), true)
})
