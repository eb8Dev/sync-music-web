import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import qrcode from 'qrcode-generator'
import { go } from '../lib/route'
import { lookup, positionAt, search, view } from '../lib/party'
import { countdownText, newYearAhead, startsYear } from '../lib/season'
import { loadApi } from '../lib/youtube'
import { time } from '../ui/use'
import { Face, From, Icon, Panel, People, Reactions, Round } from '../ui/kit'
import { nameFor, STICKERS } from '../lib/cast'
import { log } from '../lib/events'
import Character from '../ui/Character'
import Lights from '../ui/Lights'
import Loop from '../ui/Loop'
import Player from '../ui/Player'
import Sticker from '../ui/Sticker'
import StringBar from '../ui/StringBar'

const PAINTS = ['#3ba0ff', '#ff5c97', '#b9e53c', '#ffb627', '#a982ff']
const PAINT_NAMES = ['Blue', 'Pink', 'Lime', 'Gold', 'Violet']
const thumb = (track) => `https://i.ytimg.com/vi/${track.videoId}/mqdefault.jpg`

export default function Room({ party, state, act, say }) {
  const { room, phase } = state
  const v = view(room)
  const [panel, showPanel] = useState(null)
  const setPanel = useCallback((name) => {
    if (name) log('screen_opened', { screen: name })
    showPanel(name)
  }, [])
  const [player, setPlayer] = useState({})
  const resume = useRef(() => {})
  const onStatus = useCallback((s) => setPlayer(s), [])
  const send = (event, data) => act(() => party.send(event, data))
  const ring = room.settings.lights ? 'var(--ink)' : PAINTS[room.themeIndex]
  const close = () => setPanel(null)

  return (
    <main className={v.inLobby ? 'room in-lobby' : 'room'} data-paint={room.themeIndex}>
      {room.settings.lights && <Lights theme={room.themeIndex} playing={v.inLobby || room.playback.isPlaying} />}
      <header className="bar">
        <Round icon="leave" label="Leave party" className="clear" onClick={() => setPanel('leave')} />
        <h1>{room.name}</h1>
        <button className="bare" onClick={() => setPanel('people')} aria-label={`${room.members.length} people here. See who`} data-tip="See who’s here">
          <People faces={room.members.map((m) => m.avatar)} ring={ring} mood={room.playback.isPlaying ? 'dancing' : 'idle'} />
        </button>
        <Round icon="invite" label="Invite people" onClick={() => setPanel('invite')} />
        <Round icon="dots" label="Party settings" className="clear" onClick={() => setPanel('rules')} />
      </header>

      {v.inLobby ? (
        <Lobby party={party} state={state} v={v} send={send} open={setPanel} />
      ) : (
        <>
          <section className="stage">
            <div className="video">
              <Player party={party} room={room} onStatus={onStatus} resumeRef={resume} />
              {!v.current && <p className="video-empty">That’s the queue. Who’s next?</p>}
            </div>
            <NowPlaying party={party} room={room} v={v} player={player} offline={phase === 'reconnecting'} send={send} onResume={() => resume.current()} />
          </section>
          <Side party={party} state={state} v={v} send={send} act={act} open={setPanel} />
        </>
      )}

      {panel === 'invite' && <Invite party={party} crews={state.crews} room={room} onClose={close} say={say} />}
      {panel === 'add' && <AddSong party={party} act={act} onClose={close} />}
      {panel === 'people' && (
        <Panel title="Who’s here" onClose={close}>
          <ul className="list">
            {room.members.map((m) => (
              <li key={m.id}>
                <Face of={m.avatar} size={48} color={m.userId === room.you ? 'var(--blue)' : undefined} mood={m.away ? 'asleep' : room.playback.isPlaying ? 'dancing' : 'idle'} />
                <span className="grow">
                  <b>{m.username}</b>
                  <small>{[m.userId === room.you && 'You', m.isHost && 'Host', m.away && 'Stepped out'].filter(Boolean).join(', ')}</small>
                </span>
                {v.isHost && !m.isHost && <Round icon="close" label={`Remove ${m.username}`} className="clear" onClick={() => send('KICK_USER', { targetId: m.id })} />}
              </li>
            ))}
          </ul>
          <CrewCard room={room} send={send} />
        </Panel>
      )}
      {panel === 'time' && <StartTime room={room} act={act} party={party} onClose={close} />}
      {panel === 'rules' && <Rules room={room} isHost={v.isHost} send={send} onClose={close} />}
      {panel === 'leave' && (
        <Panel title="Heading out?" onClose={close}>
          <p className="soft">
            {v.isHost ? 'It’s your party. End it to get everyone the recap, or slip out and let the queue play on.' : 'The party goes on. The link still works if you want back in.'}
          </p>
          <div className="stack">
            {v.isHost && (
              <button className="pill pink" onClick={() => send('END_PARTY')}>
                End party for everyone
              </button>
            )}
            <button
              className={v.isHost ? 'pill dark' : 'pill pink'}
              onClick={() => {
                party.leave()
                go('/')
              }}
            >
              {v.isHost ? 'Just leave' : 'Leave'}
            </button>
            <button className="pill dark" onClick={close}>
              Stay
            </button>
          </div>
        </Panel>
      )}
    </main>
  )
}

// ---- Lobby ----

function Lobby({ party, state, v, send, open }) {
  const { room, countdownEndsAt } = state
  useEffect(() => void loadApi().catch(() => {}), [])
  const people = room.members.slice(0, 12)
  // With the host gone a while, anyone can get it going.
  const canStart = v.isHost || (v.canControl && !room.hostPresent)
  return (
    <section className="lobby">
      <div className="ring">
        <Loop size={320} stroke={27} kick={room.members.length} mood={countdownEndsAt ? 'busy' : 'idle'} a="#150a26" b="#f7f2ff" />
        {people.map((m, i) => (
          <span key={m.userId} className="seat" style={{ '--turn': `${(i * 360) / people.length - 90}deg` }} title={m.username}>
            <Face size={62} className="pop" ring={room.settings.lights ? 'var(--ink)' : PAINTS[room.themeIndex]} color={m.userId === room.you ? (room.themeIndex === 0 ? 'var(--gold)' : 'var(--blue)') : 'var(--plum)'} of={m.avatar} mood={countdownEndsAt ? 'dancing' : 'idle'} />
          </span>
        ))}
        {countdownEndsAt ? (
          <Countdown endsAt={countdownEndsAt} clock={party.clock} />
        ) : room.startsAt ? (
          <StartsIn room={room} clock={party.clock} onClick={() => open('invite')} />
        ) : (
          <button className="code" onClick={() => open('invite')} aria-label={`Party code ${[...room.id].join(' ')}. Invite people`}>
            <b>{room.id}</b>
            <span>Tap to invite</span>
          </button>
        )}
      </div>
      <div className="lobby-do">
        {v.current && (
          <div className="first">
            <img src={thumb(v.current)} alt="" />
            <span className="grow">
              <b>{v.current.title}</b>
              <small>{room.queue.length === 1 ? 'Up first' : `Up first, then ${room.queue.length - 1} more`}</small>
            </span>
          </div>
        )}
        {v.canAdd && (
          <button className={v.current && canStart ? 'pill white' : 'pill ink'} onClick={() => open('add')}>
            <Icon name="plus" /> {v.current ? 'Add songs' : 'Add the first song'}
          </button>
        )}
        {canStart
          ? v.current && (
              <button className="pill ink" disabled={!!countdownEndsAt} onClick={() => send('COUNTDOWN')}>
                <Icon name="play" /> {countdownEndsAt ? 'Here we go' : room.startsAt ? 'Start it now instead' : 'Start the music'}
              </button>
            )
          : <p>{room.startsAt ? 'The music starts by itself. Stay here.' : room.hostPresent ? 'The host starts the music' : 'The host stepped out. If they stay away, you can start it.'}</p>}
        {v.isHost && !countdownEndsAt && (
          <button className="quiet" onClick={() => open('time')}>
            {room.startsAt ? 'Change the time' : 'Start at a set time'}
          </button>
        )}
      </div>
    </section>
  )
}

/** The wait for a set time, counted on the server's clock so every screen shows the same second. */
function StartsIn({ room, clock, onClick }) {
  const [left, setLeft] = useState(() => room.startsAt - clock.now())
  useEffect(() => {
    const t = setInterval(() => setLeft(room.startsAt - clock.now()), 100)
    return () => clearInterval(t)
  }, [room.startsAt, clock])
  const text = countdownText(left)
  if (text.length < 3)
    return (
      <strong key={text} className="count pop" style={{ '--w': 130 }}>
        {text}
      </strong>
    )
  const at = new Date(room.startsAt)
  return (
    <button className="code wait" onClick={onClick} aria-label={`Starts in ${text}. Invite people`}>
      <b>{text}</b>
      <span>{startsYear(at) ? `to ${at.getFullYear()}` : `until ${at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`}</span>
      <span>{room.id}. Tap to invite</span>
    </button>
  )
}

/** The host picks when the music starts by itself. */
function StartTime({ room, act, party, onClose }) {
  const [time, setTime] = useState('')
  const [now] = useState(() => new Date())
  const day = (add, h = 0, m = 0) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + add, h, m)
  const midnight = day(1)
  const newYear = newYearAhead(now) || (startsYear(midnight) ? midnight : null)
  const set = async (at) => (await act(() => party.send('SCHEDULE', { at: at && at.getTime() }))) && onClose()
  const pick = (e) => {
    e.preventDefault()
    const [h, m] = time.split(':').map(Number)
    const today = day(0, h, m)
    set(today > new Date() ? today : day(1, h, m))
  }
  return (
    <Panel title="When does it start?" onClose={onClose}>
      <p className="soft">The first song starts by itself, at that exact second, on every screen that has the party open.</p>
      <div className="stack">
        {newYear && (
          <button className="pill gold" onClick={() => set(newYear)}>
            As {newYear.getFullYear()} begins
          </button>
        )}
        {(!newYear || newYear - midnight > 0) && (
          <button className={newYear ? 'pill dark' : 'pill gold'} onClick={() => set(midnight)}>
            At midnight{newYear ? ' tonight' : ''}
          </button>
        )}
        <form className="pick-time" onSubmit={pick}>
          <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} aria-label="Start time" />
          <button className="pill dark">Set this time</button>
        </form>
        {room.startsAt && (
          <button className="pill dark" onClick={() => set(null)}>
            No set time
          </button>
        )}
      </div>
    </Panel>
  )
}

function Countdown({ endsAt, clock }) {
  const [left, setLeft] = useState(3)
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((endsAt - clock.now()) / 1000)))
    tick()
    const t = setInterval(tick, 60)
    return () => clearInterval(t)
  }, [endsAt, clock])
  return (
    <strong key={left} className="count pop" style={{ '--w': 90 + (3 - Math.min(3, left)) * 20 }}>
      {left || 'Go'}
    </strong>
  )
}

// ---- Now playing ----

/** Everyone, lined up along the panel. They dance while music plays and jump when they react. */
function Crowd({ people, onReaction, mood, lights }) {
  const [hype, setHype] = useState({})
  useEffect(() => onReaction((_, uid) => uid && setHype((h) => ({ ...h, [uid]: (h[uid] || 0) + 1 }))), [onReaction])
  return (
    <div className={lights ? 'crowd with-speakers' : 'crowd'} aria-hidden="true">
      {lights && <Sticker of="Speaker" size={96} />}
      {people.slice(0, 12).map((m) => (
        <span key={m.userId} className="pop">
          <Character name={nameFor(m.avatar)} width={84} mood={m.away ? 'asleep' : mood} hype={hype[m.userId]} />
        </span>
      ))}
      {lights && <Sticker of="Speaker" size={96} />}
    </div>
  )
}

function NowPlaying({ party, room, v, player, offline, send, onResume }) {
  const track = v.current
  const duration = player.duration || track?.durationMs || 0
  const position = () => positionAt(room.playback, party.clock.now())
  const { isPlaying, currentIndex } = room.playback
  const [text, mood] = offline
    ? ['Reconnecting', 'busy']
    : player.failed
      ? ['Can’t play here', 'idle']
      : player.stuck
        ? ['Tap to play', 'idle']
        : !isPlaying
          ? ['Paused', 'synced']
          : player.inSync
            ? ['In sync', 'synced']
            : ['Syncing', 'busy']
  return (
    <div className="now">
      <div className="now-top">
        <div className="grow">
          <h2>{track?.title || 'Queue is empty'}</h2>
          <p>{!track ? 'Add something to keep it going' : track.mystery ? 'Who queued this?' : <>From <From who={track.addedBy} /></>}</p>
        </div>
        {track && (
          <button className={player.stuck ? 'badge stuck' : 'badge'} disabled={!player.stuck} onClick={onResume} aria-live="polite" data-tip={player.inSync && isPlaying ? 'You hear the same second as everyone' : undefined}>
            <Loop size={22} stroke={3.6} mood={mood} /> {text}
          </button>
        )}
      </div>
      {track && (
        <>
          <StringBar position={position} duration={duration} playing={isPlaying} onReaction={party.onReaction} onSeek={v.canControl ? (ms) => send('SEEK', { position: ms / 1000 }) : undefined} />
          <Times position={position} duration={duration} />
          {v.canControl ? (
            <div className="controls">
              <Round icon="prev" label="Previous song" className="tint" disabled={!currentIndex} onClick={() => send('CHANGE_INDEX', { newIndex: currentIndex - 1 })} />
              <button className="pill ink" aria-label={isPlaying ? 'Pause for everyone' : 'Play for everyone'} data-tip={isPlaying ? 'Pause for everyone' : 'Play for everyone'} onClick={() => send(isPlaying ? 'PAUSE' : 'PLAY')}>
                <Icon name={isPlaying ? 'pause' : 'play'} size={30} />
              </button>
              <Round icon="next" label="Next song" className="tint" disabled={currentIndex + 1 >= room.queue.length} onClick={() => send('CHANGE_INDEX', { newIndex: currentIndex + 1 })} />
            </div>
          ) : (
            <Vote room={room} send={send} />
          )}
          <Crowd lights={room.settings.lights && isPlaying && !offline} people={room.members} onReaction={party.onReaction} mood={offline ? 'asleep' : isPlaying ? 'dancing' : 'idle'} />
        </>
      )}
    </div>
  )
}

function Times({ position, duration }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000)
    return () => clearInterval(t)
  }, [])
  const at = position()
  return (
    <div className="times" aria-hidden="true">
      <span>{time(duration ? Math.min(at, duration) : at)}</span>
      <span>{duration ? time(duration) : ''}</span>
    </div>
  )
}

function Vote({ room, send }) {
  const { enabled, votes, required, voters } = room.votes
  if (!enabled) return <p className="note">{room.hostPresent ? 'The host is on the controls' : 'The host stepped out. The queue plays on.'}</p>
  const voted = voters.includes(room.you)
  return (
    <button className="pill ink vote" disabled={voted} onClick={() => send('VOTE_SKIP')} style={{ '--fill': Math.min(1, votes / Math.max(1, required)) }}>
      <span>{voted ? `You voted. ${required - votes} more to skip` : `Vote to skip ${votes}/${required}`}</span>
    </button>
  )
}

// ---- Queue and chat ----

function Side({ party, state, v, send, act, open }) {
  const { room, chat } = state
  const [tab, setTab] = useState(room.mode === 'movie' ? 'chat' : 'queue')
  const lines = chat.filter((l) => l.uid).length
  const [seen, setSeen] = useState(lines)
  if (tab === 'chat' && seen !== lines) setSeen(lines)
  const unread = Math.max(0, lines - seen)
  return (
    <section className="side">
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === 'queue'} onClick={() => setTab('queue')}>
          Up next
        </button>
        <button role="tab" aria-selected={tab === 'chat'} onClick={() => setTab('chat')}>
          Chat {unread > 0 && <i>{unread}</i>}
        </button>
      </div>
      {tab === 'queue' ? <Queue party={party} state={state} v={v} send={send} act={act} open={open} /> : <Chat party={party} chat={chat} you={room.you} act={act} />}
      <div className="react">
        {Object.entries(STICKERS).map(([e, name]) => (
          <button key={e} onClick={() => party.react(e)} aria-label={`React: ${name}`} data-tip={name}>
            <Sticker of={e} />
          </button>
        ))}
      </div>
      <Reactions onReaction={party.onReaction} />
    </section>
  )
}

const ROW = 68

function Queue({ party, state, v, send, act, open }) {
  const { room, reveal, guess } = state
  const { current, upcoming } = v
  const others = room.members.filter((m) => m.userId !== room.you)
  const mine = guess?.trackId === current?.id ? guess?.uid : null
  return (
    <>
      <div className="scroll">
        {current?.mystery && others.length > 0 && (
          <div className="card violet">
            <h3>Who queued this?</h3>
            <div className="guesses">
              {others.map((m) => (
                <button key={m.userId} aria-pressed={mine === m.userId} onClick={() => act(() => party.guess(current.id, m.userId))}>
                  <Face size={52} color={mine === m.userId ? 'var(--gold)' : 'var(--ink)'} of={m.avatar} hype={mine === m.userId ? 1 : 0} />
                  <span>{m.username}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        {reveal && (
          <div className="card gold pop">
            <h3>It was <From who={reveal.addedBy} /></h3>
            <p>{reveal.winners.length ? `${reveal.winners.join(', ')} called it.` : 'Nobody called it.'}</p>
          </div>
        )}
        {room.settings.fairQueue && upcoming.length > 0 && <p className="hint">Pass the aux is on. Everyone gets a turn.</p>}
        {!upcoming.length && <p className="hint">{v.canAdd ? 'Nothing lined up. Your pick.' : 'Nothing lined up. The host picks the songs.'}</p>}
        <ol className="queue" style={{ height: upcoming.length * ROW }}>
          {[...upcoming.entries()]
            // A steady DOM order lets rows glide to their new place instead of jumping.
            .sort(([, a], [, b]) => (a.id < b.id ? -1 : 1))
            .map(([i, t]) => {
              const voted = t.voters.includes(room.you)
              return (
                <li key={t.id} style={{ transform: `translateY(${i * ROW}px)` }}>
                  <img src={thumb(t)} alt="" loading="lazy" />
                  <span className="grow">
                    <b>{t.title}</b>
                    <small>
                      <From who={t.addedBy} />
                      {t.durationMs ? `, ${time(t.durationMs)}` : ''}
                    </small>
                  </span>
                  {(v.isHost || t.addedByUid === room.you) && <Round icon="close" label={`Remove ${t.title}`} data-tip="Remove" className="clear small" onClick={() => send('REMOVE_TRACK', { trackId: t.id })} />}
                  <button className="bump" aria-pressed={voted} aria-label={`Bump up ${t.title}. ${t.voters.length} votes`} data-tip={voted ? 'Take your vote back' : 'Vote it up the queue'} onClick={() => send('UPVOTE_TRACK', { trackId: t.id })}>
                    <Icon name="up" size={18} /> {t.voters.length || ''}
                  </button>
                </li>
              )
            })}
        </ol>
      </div>
      {v.canAdd && (
        <button className="pill gold add" onClick={() => open('add')}>
          <Icon name="plus" /> Add songs
        </button>
      )}
    </>
  )
}

function Chat({ party, chat, you, act }) {
  const [text, setText] = useState('')
  const log = useRef(null)
  useEffect(() => {
    // Only the chat scrolls, never the page around it.
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [chat.length])
  const send = async (e) => {
    e.preventDefault()
    const message = text.trim()
    if (!message) return
    setText('')
    if (!(await act(() => party.send('SEND_MESSAGE', { message })))) setText((now) => now || message)
  }
  return (
    <>
      <div className="scroll chat" role="log" ref={log}>
        {!chat.length && <p className="hint">Say something</p>}
        {chat.map((l, i) =>
          l.uid ? (
            <div key={l.id} className={l.uid === you ? 'line mine' : 'line'}>
              {l.uid !== you && chat[i - 1]?.uid !== l.uid && (
                <small>
                  <From who={`${l.avatar} ${l.name}`} />
                </small>
              )}
              <p>{l.text}</p>
            </div>
          ) : (
            <p key={l.id} className="event">
              {l.text}
            </p>
          ),
        )}
      </div>
      <form className="say" onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Message the party" aria-label="Message the party" />
        <button className="round gold" aria-label="Send" data-tip="Send">
          <Icon name="up" />
        </button>
      </form>
    </>
  )
}

// ---- Panels ----

/** People from your crews who aren't here. Tap one to call them in. */
function CrewCalls({ party, crews, room }) {
  const [calls, setCalls] = useState({}) // uid -> 'busy' | 'called'
  const [said, setSaid] = useState('Tap someone from your crews to call them in.')
  useEffect(() => void party.hello(), [party]) // someone may have joined a crew since
  const here = new Set([room.you, ...room.members.filter((m) => !m.away).map((m) => m.userId)])
  const out = [...new Map(crews.flatMap((c) => c.members).map((m) => [m.uid, m])).values()].filter((m) => !here.has(m.uid))
  if (!out.length) return null
  const call = async ({ uid, name }) => {
    if (calls[uid]) return
    setCalls((c) => ({ ...c, [uid]: 'busy' }))
    try {
      await party.send('INVITE', { uid })
      setCalls((c) => ({ ...c, [uid]: 'called' }))
      setSaid(`Called ${name} in.`)
    } catch (e) {
      setCalls((c) => ({ ...c, [uid]: undefined }))
      setSaid(e.message)
    }
  }
  return (
    <>
      <p className="soft" role="status">
        {said}
      </p>
      <div className="calls">
        {out.map((m) => {
          const called = calls[m.uid] === 'called'
          return (
            <button type="button" key={m.uid} className={called ? 'called' : undefined} disabled={!!calls[m.uid]} aria-label={called ? `${m.name}, called` : `Call ${m.name} in`} onClick={() => call(m)}>
              <Face of={m.avatar} size={64} color={called ? 'var(--lime)' : undefined} mood={called ? 'dancing' : 'asleep'} />
              <b>{called ? 'Called' : m.name}</b>
            </button>
          )
        })}
      </div>
    </>
  )
}

function Invite({ party, crews, room, onClose, say }) {
  const link = `${window.location.origin}/j/${room.id}?f=${room.you}`
  const qr = useMemo(() => {
    const code = qrcode(0, 'M')
    code.addData(link)
    code.make()
    const n = code.getModuleCount()
    const dots = []
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (code.isDark(y, x)) dots.push(`M${x} ${y}h1v1h-1z`)
    return { n, d: dots.join('') }
  }, [link])
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text: room.startsAt && startsYear(new Date(room.startsAt)) ? 'Let’s start the new year on the same song, at the same second. Be here before 12.' : 'Listen with me on Sync Music. Same song, same second.', url: link })
      else {
        await navigator.clipboard.writeText(link)
        say('Link copied')
        onClose()
      }
      log('invite_shared')
    } catch (e) {
      if (e.name !== 'AbortError') say('Copy the link from the address bar instead')
    }
  }
  return (
    <Panel title="Bring people in" onClose={onClose}>
      <CrewCalls party={party} crews={crews} room={room} />
      <p className="soft">Works on any phone or laptop, with or without the app.</p>
      <svg className="qr" viewBox={`-3 -3 ${qr.n + 6} ${qr.n + 6}`} role="img" aria-label="QR code to join the party" shapeRendering="crispEdges">
        <path d={qr.d} />
      </svg>
      <p className="invite-code">{room.id}</p>
      <button className="pill gold" onClick={share}>
        <Icon name="invite" /> {navigator.share ? 'Send the link' : 'Copy the link'}
      </button>
    </Panel>
  )
}

/** Keep this group for next time, or join the crew someone made. */
function CrewCard({ room, send }) {
  const { crew, you, members } = room
  const [name, setName] = useState(room.name)
  if (!crew && members.length < 2) return null
  if (crew?.members.includes(you))
    return (
      <div className="card crew-card in">
        <h3>{crew.name}</h3>
        <p>You’re in this crew. Find it under Start a party.</p>
      </div>
    )
  return (
    <form
      className="card crew-card gold"
      onSubmit={(e) => {
        e.preventDefault()
        if (crew) send('JOIN_CREW')
        else if (name.trim()) send('SAVE_CREW', { name: name.trim() })
      }}
    >
      <h3>{crew ? `Join ${crew.name}` : 'Good crowd?'}</h3>
      <p>{crew ? 'It shows up under Start a party. Leave whenever.' : 'Keep it as a crew. Next time, one tap calls everyone in.'}</p>
      {!crew && <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} aria-label="Crew name" />}
      <button className="pill ink">{crew ? 'Count me in' : 'Make it a crew'}</button>
    </form>
  )
}

const RULES = [
  ['fairQueue', 'Pass the aux', 'One song each, in turns. Nobody hogs the queue.'],
  ['mystery', 'Mystery DJ', 'Hide who queued what. Everyone guesses.'],
  ['voteSkip', 'Skip votes', 'Half the room can skip a song. Needs 3 people.'],
  ['guestQueueing', 'Everyone can add songs', 'Turn off to pick them all yourself.'],
  ['guestControls', 'Everyone gets the controls', 'Play, pause and skip for the whole party.'],
  ['lights', 'DJ lights', 'Turns the room into a dance floor, on every screen.'],
]

function Rules({ room, isHost, send, onClose }) {
  return (
    <Panel title="The rules" onClose={onClose}>
      {!isHost && <p className="soft">The host sets these.</p>}
      {RULES.map(([key, name, hint]) => (
        <label className="rule" key={key}>
          <span className="grow">
            <b>{name}</b>
            <small>{hint}</small>
          </span>
          <input type="checkbox" role="switch" checked={!!room.settings[key]} disabled={!isHost} onChange={(e) => send('UPDATE_SETTINGS', { settings: { [key]: e.target.checked } })} />
        </label>
      ))}
      {isHost && (
        <div className="rule">
          <b className="grow">Paint the room</b>
          {PAINTS.map((c, i) => (
            <button key={c} className="paint" style={{ '--c': c }} aria-label={`${PAINT_NAMES[i]} room`} aria-pressed={i === room.themeIndex} onClick={() => send('CHANGE_THEME', { themeIndex: i })} />
          ))}
        </div>
      )}
    </Panel>
  )
}

function AddSong({ party, act, onClose }) {
  const [text, setText] = useState('')
  const [found, setFound] = useState({ list: null, note: null })
  const [busy, setBusy] = useState(false)
  const [added, setAdded] = useState({})

  useEffect(() => {
    const q = text.trim()
    let off = false
    const timer = setTimeout(async () => {
      if (q.length < 2) return setFound({ list: null, note: null })
      setBusy(true)
      const isLink = /youtu\.?be/i.test(q)
      try {
        const list = isLink ? [await lookup(q)] : await search(q, party.get().room?.mode)
        if (!off) setFound({ list, note: list.length ? null : 'Nothing found. Try fewer words.' })
      } catch (e) {
        if (!off) setFound({ list: null, note: e.code === 'SEARCH_OFF' ? 'Search isn’t on yet. Paste a YouTube link instead.' : e.message })
      }
      if (!off) setBusy(false)
    }, 450)
    return () => {
      off = true
      clearTimeout(timer)
    }
  }, [text, party])

  const add = async (s) => {
    if (added[s.videoId]) return
    setAdded((a) => ({ ...a, [s.videoId]: 'busy' }))
    const ok = await act(() => party.send('ADD_TRACK', { track: { videoId: s.videoId, title: s.title, artist: s.artist || '', ...(s.durationMs ? { durationMs: s.durationMs } : {}) } }))
    setAdded((a) => ({ ...a, [s.videoId]: ok ? 'done' : undefined }))
  }
  return (
    <Panel title="Add songs" onClose={onClose}>
      <div className="search">
        <input value={text} onChange={(e) => setText(e.target.value)} type="search" placeholder="Song, artist or YouTube link" aria-label="Song, artist or YouTube link" autoFocus />
        {busy && <Loop size={24} stroke={4} mood="busy" />}
      </div>
      {found.note && <p className="soft">{found.note}</p>}
      <ul className="results">
        {found.list?.map((s) => (
          <li key={s.videoId}>
            <button onClick={() => add(s)}>
              <img src={thumb(s)} alt="" />
              <span className="grow">
                <b>{s.title}</b>
                <small>{[s.artist, s.durationMs && time(s.durationMs)].filter(Boolean).join(', ')}</small>
              </span>
              {added[s.videoId] ? (
                <Loop size={34} stroke={4} mood={added[s.videoId] === 'done' ? 'synced' : 'busy'}>
                  {added[s.videoId] === 'done' && <Icon name="check" size={18} />}
                </Loop>
              ) : (
                <Icon name="plus" size={28} />
              )}
            </button>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
