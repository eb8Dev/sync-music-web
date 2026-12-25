import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

// Node needs an import attribute for JSON that the bundler doesn't, so read the module's source.
const data = readFileSync(new URL('../src/lib/characters.json', import.meta.url), 'utf8')
const source = readFileSync(new URL('../src/lib/cast.js', import.meta.url), 'utf8').replace(/^import data.*$/m, `const data = ${data}`)
const { FACES, nameFor } = await import(`data:text/javascript,${encodeURIComponent(source)}`)

test('old emoji map to the same characters as in the app', () => {
  assert.equal(FACES.length, 16)
  assert.equal(nameFor('🐸'), 'Frog')
  // The app picks the same ones: see test/character_test.dart there.
  assert.deepEqual(['🎸', '🎹', '🕶️', '👑', '👤'].map(nameFor), ['Disco', 'Boo', 'Boo', 'Cherry', 'Beat'])
})
