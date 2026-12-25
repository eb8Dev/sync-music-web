export const FACES = ['🎧', '🎸', '🎹', '🎤', '🎷', '🥁', '📼', '💿', '🔥', '⚡', '🌙', '🧢', '😎', '👀', '🎩', '🐸', '🦋', '🍒', '🥭', '🪩', '👾', '🐯']

function read(key) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null // private mode with storage off
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Works for this visit only.
  }
}

/** The id is this browser's key to its own parties. It only ever goes to our server. */
function makeId() {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
  write('userId', id)
  return id
}

const user = {
  id: read('userId') || makeId(),
  name: read('name') || '',
  face: read('face') || FACES[Math.floor(Math.random() * FACES.length)],
}
export const getUser = () => user
export function saveUser(name, face) {
  Object.assign(user, { name, face })
  write('name', name)
  write('face', face)
}
