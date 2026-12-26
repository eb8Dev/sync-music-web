import { useEffect, useMemo, useState } from 'react'
import { go } from '../lib/route'
import Sticker from '../ui/Sticker'
import { Face, From, Icon, Reactions } from '../ui/kit'
import Character from '../ui/Character'
import { newYearAhead } from '../lib/season'
import { time } from '../ui/use'
import JoinBox from '../ui/JoinBox'
import Loop from '../ui/Loop'
import StringBar from '../ui/StringBar'
import { RecapCard } from './Recap'

const PLAY = 'https://play.google.com/store/apps/details?id=com.eb.sync_music'
const link = (to) => ({
  href: to,
  onClick: (e) => {
    if (e.metaKey || e.ctrlKey) return
    e.preventDefault()
    go(to)
  },
})

export default function Landing() {
  const [newYear] = useState(() => newYearAhead())
  useEffect(() => {
    document.title = 'Sync Music: press play, everyone hears it'
  }, [])
  return (
    <div className="landing">
      <header className="top">
        <a className="mark" {...link('/')}>
          <img src="/logo.png" alt="" /> Sync Music
        </a>
        <JoinBox />
      </header>

      <main>
        {newYear && (
          <a className="ny-tile wide" {...link('/start')}>
            <span>
              <b>Hello {newYear.getFullYear()}, together</b>
              <small>One song for all of you, at 12:00:00. Set it up now.</small>
            </span>
            <Character name="Spark" width={150} mood="dancing" />
          </a>
        )}
        <section className="hero">
          <div>
            <h1>
              Press play. <br />
              Everyone hears it.
            </h1>
            <p>Start a party, send the link, and every phone lands on the same second of the same song.</p>
            <div className="cta">
              <a className="pill gold" {...link('/start')}>
                Start a party
              </a>
              <a className="pill dark" href={PLAY}>
                Get the Android app
              </a>
            </div>
          </div>
          <Duet />
        </section>

        <section className="slab lime">
          <h2>Your friend with the iPhone? Also in.</h2>
          <p>The link opens the party in any browser. Nobody has to install anything or pay for anything to hear what you’re playing.</p>
          <div className="devices" aria-hidden="true">
            {['Android app', 'iPhone', 'Laptop', 'That one tablet'].map((d) => (
              <span key={d}>
                <Loop size={26} stroke={4.4} mood="synced" /> {d}
              </span>
            ))}
          </div>
        </section>

        <section className="slab pink two">
          <div>
            <h2>Pass the aux</h2>
            <p>One song each, in turns. Nobody drops eleven tracks in a row. Bump the ones you want sooner.</p>
          </div>
          <Turns />
        </section>

        <section className="slab violet two">
          <div>
            <h2>Who queued this?</h2>
            <p>Mystery DJ hides the names. Guess whose song it is before the end, then find out who has been hiding a taste for 2009.</p>
          </div>
          <Guess />
        </section>

        <section className="slab ink two">
          <div>
            <h2>Proof it happened</h2>
            <p>When the party ends, everyone gets the recap: songs, best aux, song of the night. Post it or deny it.</p>
          </div>
          <RecapCard
            paint={0}
            recap={{ name: 'Example party', songs: 23, people: 5, minutes: 84, reactions: 312, topEmoji: '🔥', topTrack: { title: 'The one Dev fought for' }, topDj: { avatar: '🥭', name: 'Dev', score: 131 }, bestGuesser: { avatar: '🪩', name: 'Chioma', score: 6 } }}
          />
        </section>

        <section className="slab gold last">
          <div>
            <h2>Someone’s waiting on a song.</h2>
            <a className="pill ink" {...link('/start')}>
              Start a party
            </a>
          </div>
          <Character name="Duo" width={480} mood="dancing" />
        </section>
      </main>

      <footer className="foot">
        <p>Songs play through YouTube, so YouTube’s ads and rules come along.</p>
        <nav aria-label="Legal and contact">
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
          <a href="mailto:eenadulab@gmail.com">Contact</a>
          <a href={PLAY}>Google Play</a>
        </nav>
      </footer>
    </div>
  )
}

const clockNow = () => performance.now()
const startedAt = clockNow()

/** The pitch, playable: two phones, one string. Touch either and the other follows. */
function Duet() {
  const LENGTH = 214000
  const [playing, setPlaying] = useState(true)
  const [base, setBase] = useState(() => ({ at: 71000, since: startedAt }))
  const [settled, setSettled] = useState(true)
  const [kick, setKick] = useState(0)
  const bus = useMemo(() => {
    const all = new Set()
    return { on: (f) => (all.add(f), () => all.delete(f)), send: (e) => all.forEach((f) => f(e)) }
  }, [])
  const position = () => (playing ? (base.at + clockNow() - base.since) % LENGTH : base.at)
  useEffect(() => {
    if (settled) return
    const t = setTimeout(() => setSettled(true), 650)
    return () => clearTimeout(t)
  }, [settled])
  const change = (at, play) => {
    setBase({ at, since: clockNow() })
    setPlaying(play)
    setSettled(false)
    setKick((k) => k + 1)
  }
  const phone = (who, face, paint) => (
    <div className="phone" data-paint={paint}>
      <div className="phone-who">
        <Face of={face} size={56} mood={playing ? 'dancing' : 'idle'} hype={kick} /> <b>{who}</b>
      </div>
      <StringBar position={position} duration={LENGTH} playing={playing} onReaction={bus.on} onSeek={(ms) => change(ms, playing)} label={`Song position on ${who}’s phone`} />
      <Clock position={position} />
      <div className="phone-do">
        <button className="pill ink" onClick={() => change(position(), !playing)} aria-label={playing ? 'Pause both' : 'Play both'}>
          <Icon name={playing ? 'pause' : 'play'} size={26} />
        </button>
        <button className="round ink" onClick={() => bus.send('🔥')} aria-label="React with fire">
          <Sticker of="🔥" size={42} />
        </button>
      </div>
    </div>
  )
  return (
    <div className="duet">
      {phone('You', '🎧', 0)}
      <div className="duet-loop">
        <Loop size={84} stroke={10} mood={settled ? 'synced' : 'busy'} kick={kick} />
      </div>
      {phone('Them', '🪩', 1)}
      <Reactions onReaction={bus.on} />
    </div>
  )
}

function Clock({ position }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 500)
    return () => clearInterval(t)
  }, [])
  return <span className="times">{time(position())}</span>
}

/** Three friends' songs taking turns, one step at a time. */
function Turns() {
  const songs = ['🐯 Ben', '🪩 Chioma', '🥭 Dev', '🐯 Ben', '🪩 Chioma']
  const [first, setFirst] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setFirst((n) => n + 1), 2200)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="turns" aria-hidden="true">
      {songs.map((_, k) => {
        const slot = (((k - first) % 5) + 5) % 5
        const who = ['🐯 Ben', '🪩 Chioma', '🥭 Dev'][(first + slot) % 3]
        return (
          <div key={k} style={{ transform: `translateY(${slot === 4 ? -44 : slot * 66}px)`, opacity: slot === 4 ? 0 : 1, transitionProperty: slot === 3 ? 'opacity' : undefined }} className={slot === 0 ? 'on' : ''}>
            <span>
              <From who={who} />
            </span>
            <span>{slot === 0 ? 'playing' : slot === 1 ? 'next' : ''}</span>
          </div>
        )
      })}
    </div>
  )
}

function Guess() {
  const [pick, setPick] = useState(null)
  const people = [['🐯', 'Ben'], ['🪩', 'Chioma'], ['🥭', 'Dev']]
  return (
    <div className="guess-demo">
      <div className="guesses">
        {people.map(([face, name]) => (
          <button key={name} aria-pressed={pick === name} onClick={() => setPick(name)}>
            <Face size={84} color={pick === name ? 'var(--gold)' : 'var(--ink)'} of={face} hype={pick === name ? 1 : 0} mood={pick === name ? 'dancing' : 'idle'} />
            <span>{name}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite">{!pick ? 'Go on, pick one.' : pick === 'Chioma' ? 'You called it. It was Chioma.' : `Not ${pick}. It was Chioma, obviously.`}</p>
    </div>
  )
}
