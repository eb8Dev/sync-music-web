import { useEffect, useState, useSyncExternalStore } from 'react'
import { go } from '../lib/route'
import { getUser, saveUser } from '../lib/user'
import { FACES, nameFor } from '../lib/cast'
import Character from '../ui/Character'
import { Party, preview } from '../lib/party'
import { useToast } from '../ui/use'
import { Toast } from '../ui/kit'
import Loop from '../ui/Loop'
import Recap from './Recap'
import Room from './Room'

const PLAY = 'https://play.google.com/store/apps/details?id=com.eb.sync_music'

/** Door, party and recap for one invite link. Without a code it starts a new party. */
export default function PartyPage({ code }) {
  const [party] = useState(() => new Party({ identity: () => ({ userId: getUser().id, username: getUser().name, avatar: getUser().face }) }))
  const state = useSyncExternalStore(party.subscribe, party.get)
  const { act, say, toast } = useToast()

  useEffect(() => {
    party.warmUp() // wakes a sleeping server while they type their name
    return party.dispose
  }, [party])
  const { phase, room } = state
  useEffect(() => {
    if (phase !== 'live') return
    window.history.replaceState(null, '', `/j/${room.id}`)
    document.title = `${room.name} on Sync Music`
    let lock
    const hold = () => !document.hidden && navigator.wakeLock?.request('screen').then((l) => (lock = l), () => {})
    hold()
    document.addEventListener('visibilitychange', hold)
    return () => {
      document.removeEventListener('visibilitychange', hold)
      lock?.release()
    }
  }, [phase, room?.id, room?.name])

  let page
  if (phase === 'live' || phase === 'reconnecting') page = <Room party={party} state={state} act={act} say={say} />
  else if (phase === 'ended') page = <Recap state={state} say={say} />
  else if (phase === 'kicked')
    page = (
      <main className="center">
        <h1 className="big">You’re out.</h1>
        <p className="soft">{state.message}</p>
        <button className="pill gold" onClick={() => go('/')}>
          Back home
        </button>
      </main>
    )
  else page = <Door code={code} party={party} busy={phase === 'joining'} act={act} />
  return (
    <>
      {page}
      <Toast toast={toast} />
    </>
  )
}

function Door({ code, party, busy, act }) {
  const [name, setName] = useState(getUser().name)
  const [face, setFace] = useState(getUser().face)
  const [info, setInfo] = useState(null)
  const [gone, setGone] = useState(false)
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    if (!code) return
    let off = false
    preview(code).then(
      (p) => !off && setInfo(p),
      (e) => !off && e.code === 'PARTY_NOT_FOUND' && setGone(true),
    )
    return () => (off = true)
  }, [code])
  useEffect(() => {
    if (!busy) return
    const t = setTimeout(() => setSlow(true), 5000)
    return () => {
      clearTimeout(t)
      setSlow(false)
    }
  }, [busy])

  if (gone)
    return (
      <main className="center">
        <Character name="Duo" width={300} mood="asleep" />
        <h1 className="big">That party’s over.</h1>
        <p className="soft">Or the code is off by a letter. Start your own and send this to whoever invited you.</p>
        <button className="pill gold" onClick={() => go('/start')}>
          Start a party
        </button>
      </main>
    )

  const enter = (e) => {
    e.preventDefault()
    const clean = name.trim()
    if (!clean || busy) return
    saveUser(clean, face)
    act(() => (code ? party.join(code) : party.create(`${clean}'s party`)))
  }
  const android = /Android/i.test(navigator.userAgent)
  return (
    <main className="door" data-paint={info?.themeIndex ?? (code ? 1 : 3)}>
      <form onSubmit={enter}>
        <h1 className="big">{code ? info?.name || 'You’re invited' : 'Start a party'}</h1>
        <p>
          {!code
            ? 'Pick a face and a name. You get a link to send around.'
            : info
              ? `${info.memberCount} in there now${info.isPlaying ? `, on ${info.nowPlaying}` : ''}. Who’s joining?`
              : 'Who’s joining?'}
        </p>
        <div className="door-face">
          <Loop size={180} stroke={14} a="#150a26" b="#f7f2ff" closed="#150a26" mood={busy ? 'busy' : name.trim() ? 'synced' : 'idle'} kick={FACES.indexOf(face)}>
            <span key={face} className="pop">
              <Character name={nameFor(face)} width={212} mood={busy || name.trim() ? 'dancing' : 'idle'} />
            </span>
          </Loop>
        </div>
        <div className="faces" role="radiogroup" aria-label="Your face">
          {FACES.map((f) => (
            <button type="button" key={f} role="radio" aria-checked={f === face} aria-label={nameFor(f)} className="face-pick" onClick={() => setFace(f)}>
              <Character name={nameFor(f)} width={90} />
            </button>
          ))}
        </div>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Your name" aria-label="Your name" autoComplete="nickname" />
        <button className="pill ink" disabled={!name.trim() || busy}>
          {busy ? 'Getting you in' : code ? 'Get in' : 'Let’s go'}
        </button>
        {slow && <p>The server was napping. Waking it can take up to a minute.</p>}
        {code && android && (
          <a className="quiet" href={`intent://join/${code}#Intent;scheme=syncmusic;package=com.eb.sync_music;S.browser_fallback_url=${encodeURIComponent(PLAY)};end`}>
            Open in the app instead
          </a>
        )}
      </form>
    </main>
  )
}
