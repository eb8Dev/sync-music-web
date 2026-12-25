import data from './characters.json'

// Our characters, played from characters.json. That file is made by characters/build.py in the app's
// repository, and the app plays the same one.

export const ART = data.art
const NAMES = Object.fromEntries(Object.entries(data.emoji).map(([name, emoji]) => [emoji, name]))
export const FACES = Object.keys(NAMES)
/** Faces from before the characters existed always get the same one of the twelve, as in the app. */
export const faceFor = (emoji) => (NAMES[emoji] ? emoji : FACES[[...(emoji || '🎧')].reduce((sum, c) => sum + c.codePointAt(0), 0) % FACES.length])
export const nameFor = (emoji) => NAMES[faceFor(emoji)]
