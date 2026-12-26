import { useEffect, useRef } from 'react'
import { play } from '../lib/sticker'

/** One of our animated stickers. */
export default function Sticker({ of, size = 42 }) {
  const canvas = useRef(null)
  useEffect(() => play(canvas.current, of, size), [of, size])
  return <canvas ref={canvas} className="sticker" aria-hidden="true" />
}
