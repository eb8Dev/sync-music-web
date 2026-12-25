import { useEffect, useState, useSyncExternalStore } from 'react'
import { go, inviter } from '../lib/route'
import { getUser, saveUser } from '../lib/user'
import { EARNED, FACES, hasFace, howToEarn, nameFor } from '../lib/cast'
import { canStillEarnNewYear, newYearAhead } from '../lib/season'
import Character from '../ui/Character'
import { Party, preview } from '../lib/party'
import { useToast } from '../ui/use'
import { Panel, People, Toast } from '../ui/kit'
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
  else page = <Door code={code} party={party} me={state.me} crews={state.crews} busy={phase === 'joining'} act={act} />
  return (
    <>
      {page}
      {state.earned && (
        <Panel title={`${nameFor(state.earned)} is yours`} onClose={party.gotIt}>
          <div className="earned">
            <Character name={nameFor(state.earned)} width={240} mood="dancing" />
          </div>
          <button
            className="pill gold"
            onClick={() => {
              saveUser(getUser().name, state.earned)
              party.gotIt()
              say(`You’re ${nameFor(state.earned)} from the next party on`)
            }}
          >
            Be {nameFor(state.earned)}
          </button>
        </Panel>
      )}
      <Toast toast={toast} />
    </>
  )
}

function Door({ code, party, me, crews, busy, act }) {
  const [from] = useState(inviter)
  const [hint, setHint] = useState(null)
  const [newYear] = useState(() => (code ? null : newYearAhead()))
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

  const start = (run) => {
    const clean = name.trim()
    if (!clean || busy) return
    saveUser(clean, hasFace(me, face) ? face : FACES[0])
    act(run)
  }
  const enter = (e) => {
    e.preventDefault()
    start(() => (code ? party.join(code, from) : party.create(`${name.trim()}'s party`)))
  }
  const startNewYear = () =>
    start(async () => {
      await party.create(`Hello ${newYear.getFullYear()}`)
      await party.send('SCHEDULE', { at: newYear.getTime() })
    })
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
          {FACES.map((f) => {
            const open = hasFace(me, f)
            if (!open && EARNED[f][0] === 'newYear' && !canStillEarnNewYear(EARNED[f][1])) return null
            const label = open ? nameFor(f) : `${nameFor(f)}, locked: ${howToEarn(f)}`
            const pick = () => {
              setHint(open ? null : f)
              if (open) setFace(f)
            }
            return (
              <button type="button" key={f} role="radio" aria-checked={f === face} aria-label={label} className={open ? 'face-pick' : 'face-pick locked'} onClick={pick}>
                <Character name={nameFor(f)} width={90} still={!open} />
              </button>
            )
          })}
        </div>
        {hint && (
          <p aria-live="polite">
            To get {nameFor(hint)}: {howToEarn(hint)}.
          </p>
        )}
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Your name" aria-label="Your name" autoComplete="nickname" />
        <button className="pill ink" disabled={!name.trim() || busy}>
          {busy ? 'Getting you in' : code ? 'Get in' : 'Let’s go'}
        </button>
        {newYear && (
          <button type="button" className="ny-tile" disabled={!name.trim() || busy} onClick={startNewYear}>
            <span>
              <b>Hello {newYear.getFullYear()}, together</b>
              <small>Start a party that begins at 12:00:00</small>
            </span>
            <Character name="Spark" width={132} mood="dancing" />
          </button>
        )}
        {!code &&
          crews.map((c) => (
            <button type="button" key={c.id} className="crew" disabled={!name.trim() || busy} onClick={() => start(() => (c.live ? party.join(c.live) : party.create(c.name, c.id)))}>
              <People faces={c.members.map((m) => m.avatar)} ring="var(--plum)" />
              <span className="grow">
                <b>{c.name}</b>
                <small>{c.live ? 'On right now. Hop in' : 'Start one and call them in'}</small>
              </span>
            </button>
          ))}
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
