import { useEffect, useRef } from 'react'
import { nameFor, STICKERS } from '../lib/cast'
import Character from './Character'
import { play } from '../lib/sticker'

const PATHS = {
  play: 'M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z',
  pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z',
  next: 'M6 6.5v11a.8.8 0 0 0 1.2.7l8.3-5.5a.8.8 0 0 0 0-1.4L7.2 5.8A.8.8 0 0 0 6 6.5ZM17 5.5h2v13h-2z',
  prev: 'M18 6.5v11a.8.8 0 0 1-1.2.7l-8.3-5.5a.8.8 0 0 1 0-1.4l8.3-5.5a.8.8 0 0 1 1.2.7ZM5 5.5h2v13H5z',
}
const LINES = {
  plus: 'M12 5v14M5 12h14',
  up: 'M12 19V5M6 11l6-6 6 6',
  close: 'M6 6l12 12M18 6 6 18',
  check: 'm5 12.5 4.5 4.5L19 7.5',
  invite: 'M12 15V4M8 7.5 12 4l4 3.5M6 11v8h12v-8',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  leave: 'm6 9 6 6 6-6',
}
export function Icon({ name, size = 24 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      {PATHS[name] ? (
        <path d={PATHS[name]} fill="currentColor" />
      ) : (
        <path d={LINES[name]} fill="none" stroke="currentColor" strokeWidth={name === 'dots' ? 3.4 : 2.4} strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  )
}

export const Round = ({ icon, label, className = '', ...rest }) => (
  <button type="button" className={`round ${className}`} aria-label={label} data-tip={label} {...rest}>
    <Icon name={icon} />
  </button>
)

/** Someone's character, standing a little taller than its circle. */
export const Face = ({ of, size = 44, color, ring, className = '', ...character }) => (
  <span className={`face ${className}`} style={{ width: size, height: size, background: color, boxShadow: ring && `0 0 0 3px ${ring}` }}>
    <Character name={nameFor(of)} width={size * 1.62} {...character} />
  </span>
)

/** Who added a song. The server sends "🥭 Dev"; we show Dev's character next to the name. */
export function From({ who }) {
  const cut = who.indexOf(' ')
  const emoji = cut > 0 && !/[\p{L}\p{N}]/u.test(who.slice(0, cut)) && who.slice(0, cut)
  if (!emoji) return who
  return (
    <>
      <span className="mini">
        <Character name={nameFor(emoji)} width={36} still />
      </span>
      {who.slice(cut + 1)}
    </>
  )
}

/** A panel from the bottom edge. The native dialog handles focus, Escape and the backdrop. */
export function Panel({ title, onClose, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="panel"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="panel-in">
        <header>
          <h2>{title}</h2>
          <Round icon="close" label="Close" onClick={onClose} />
        </header>
        {children}
      </div>
    </dialog>
  )
}

/** Reactions fly up over the panel, never over the video. */
export function Reactions({ onReaction }) {
  const field = useRef(null)
  useEffect(
    () =>
      onReaction((emoji) => {
        const box = field.current
        if (!box || box.childElementCount > 50) return
        const size = 28 + Math.random() * 18
        const drawn = STICKERS[emoji]
        const el = document.createElement(drawn ? 'canvas' : 'span')
        const stop = drawn ? play(el, emoji, size * 2.1) : undefined
        if (!drawn) el.textContent = emoji
        el.style.left = `${8 + Math.random() * 80}%`
        el.style.fontSize = `${size}px`
        box.append(el)
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const drift = (Math.random() - 0.5) * 60
        const height = box.clientHeight
        const turn = (Math.random() - 0.5) * 40
        const frames = still
          ? [{ opacity: 1 }, { opacity: 0 }]
          : [
              { transform: 'translate(0, 20px) scale(0)', opacity: 1, easing: 'cubic-bezier(.2,1.6,.4,1)' },
              { transform: `translate(${drift * 0.3}px, ${-height * 0.2}px) scale(1.15) rotate(${turn}deg)`, opacity: 1, offset: 0.2, easing: 'cubic-bezier(.3,.1,.5,1)' },
              { transform: `translate(${drift}px, ${-height * 0.95}px) scale(.8) rotate(${-turn}deg)`, opacity: 0 },
            ]
        el.animate(frames, { duration: 1700 + Math.random() * 700 }).onfinish = () => {
          stop?.()
          el.remove()
        }
      }),
    [onReaction],
  )
  return <div ref={field} className="reactions" aria-hidden="true" />
}

export const Toast = ({ toast }) => (
  <div className="toast-spot" role="status">
    {toast && (
      <p className="toast" key={toast.at}>
        {toast.text}
      </p>
    )}
  </div>
)

export const People = ({ faces, total = faces.length, ring, mood }) => (
  <span className="people">
    {faces.slice(0, 3).map((f, i) => (
      <Face key={i} of={f} size={32} ring={ring} mood={mood} />
    ))}
    {total > 3 && <b>+{total - 3}</b>}
  </span>
)
