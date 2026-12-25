import { useState } from 'react'
import { go, parseCode } from '../lib/route'

export default function JoinBox() {
  const [text, setText] = useState('')
  const [bad, setBad] = useState(false)
  const submit = (e) => {
    e.preventDefault()
    const code = parseCode(text)
    if (code) go(`/j/${code}`)
    else setBad(true)
  }
  return (
    <form className="join" onSubmit={submit}>
      <input
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setBad(false)
        }}
        placeholder="Code or link"
        aria-label="Party code or invite link"
        aria-invalid={bad}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck="false"
      />
      <button className="pill blue">Join</button>
      {bad && <p role="alert">A code has 6 letters or numbers, like K7RQ2M.</p>}
    </form>
  )
}
