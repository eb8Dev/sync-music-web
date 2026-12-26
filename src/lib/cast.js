import data from './characters.json' with { type: 'json' }

// Our characters, played from characters.json. That file is made by characters/build.py in the app's
// repository, and the app plays the same one.

export const ART = data.art
const NAMES = Object.fromEntries(Object.entries(data.emoji).map(([name, emoji]) => [emoji, name]))
/** Our own drawing for each reaction, by the emoji it is sent as. */
export const STICKERS = data.stickers
export const FACES = Object.keys(NAMES)
/** Faces you have to earn: { emoji: ['friends' or 'weeks', how many] }. */
export const EARNED = Object.fromEntries(Object.entries(data.earned).map(([name, need]) => [data.emoji[name], need]))
export const OPEN = FACES.filter((f) => !EARNED[f])
export const hasFace = (me, face) => !EARNED[face] || ({ friends: me.friends, newYear: me.newYear || 0 }[EARNED[face][0]] ?? me.best) >= EARNED[face][1]
export function howToEarn(face) {
  const [what, n] = EARNED[face]
  if (what === 'newYear') return 'hear a song with friends as the new year begins'
  if (what === 'weeks') return `party ${n} weeks in a row`
  return n === 1 ? 'bring a friend to a party' : `bring ${n} friends`
}
/** Faces from before the characters existed always get the same one of the first twelve, as in the app. */
export const faceFor = (emoji) => (NAMES[emoji] ? emoji : OPEN[[...(emoji || '🎧')].reduce((sum, c) => sum + c.codePointAt(0), 0) % OPEN.length])
export const nameFor = (emoji) => NAMES[faceFor(emoji)]
