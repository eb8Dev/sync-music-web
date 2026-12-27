import { useCallback, useEffect, useState } from 'react'
import { STICKERS } from '../lib/cast'
import { SERVER } from '../lib/server'
import { leave, signIn, watch } from '../lib/signin'
import Loop from '../ui/Loop'
import Sticker from '../ui/Sticker'

// The private dashboard. One measure per chart, all in one colour, numbers in plain text.

const n = (v) => v.toLocaleString('en-IN')
const dayName = (day, long) => new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', long ? { weekday: 'long', day: 'numeric', month: 'long' } : { day: 'numeric', month: 'short' })
const RANGES = [[1, 'Today'], [7, '7 days'], [30, '30 days']]

const PROBLEMS = {
  "video can't play: 150": 'Video not allowed outside YouTube',
  "video can't play: 101": 'Video not allowed outside YouTube',
  'search: SEARCH_FAILED': 'YouTube search didn’t answer',
  'search: SEARCH_LIMIT': 'Out of searches for the day',
  'add track: TOO_MANY': 'Someone had 10 songs lined up already',
  'add track: DUPLICATE': 'Song was already in the queue',
  'join party: PARTY_NOT_FOUND': 'Party was over, or the code was wrong',
}

export default function Stats() {
  const [user, setUser] = useState(undefined)
  const [days, setDays] = useState(7)
  const [data, setData] = useState(null)
  const [problem, setProblem] = useState(null)
  useEffect(() => watch(setUser), [])
  useEffect(() => {
    document.title = 'Sync Music numbers'
  }, [])

  const load = useCallback(async () => {
    if (!user) return
    try {
      const res = await fetch(`${SERVER}/api/v1/stats?days=${days}`, { headers: { authorization: `Bearer ${await user.getIdToken()}` } })
      const body = await res.json()
      if (!res.ok) throw new Error(body.message)
      setData({ ...body, range: days, at: new Date() })
      setProblem(null)
    } catch (e) {
      setProblem(e.message === 'Failed to fetch' ? 'Can’t reach the server. It may be waking up; trying again in a minute.' : e.message)
    }
  }, [user, days])
  useEffect(() => {
    const first = setTimeout(load, 0)
    const again = setInterval(() => document.visibilityState === 'visible' && load(), 60000)
    return () => {
      clearTimeout(first)
      clearInterval(again)
    }
  }, [load])

  if (!user)
    return (
      <main className="stats stats-door">
        <h1 className="big">The numbers</h1>
        <p className="soft">For the people who make Sync Music.</p>
        {user === null ? (
          <button className="pill gold" onClick={() => signIn().catch((e) => e.code !== 'auth/popup-closed-by-user' && setProblem('That sign-in didn’t work. Try again.'))}>
            Sign in with Google
          </button>
        ) : (
          <Loop size={40} stroke={6} mood="busy" />
        )}
        {problem && <p role="alert">{problem}</p>}
      </main>
    )
  return (
    <main className="stats">
      <header>
        <h1>The numbers</h1>
        <div className="stats-range" role="group" aria-label="How far back">
          {RANGES.map(([d, name]) => (
            <button key={d} aria-pressed={d === days} onClick={() => setDays(d)}>
              {name}
            </button>
          ))}
        </div>
        <button
          className="quiet"
          onClick={() => {
            setData(null)
            leave()
          }}
        >
          Sign out
        </button>
      </header>
      {problem && <p role="alert">{problem}</p>}
      {!data && !problem && <Loop size={40} stroke={6} mood="busy" />}
      {data && <Numbers data={data} busy={data.range !== days} />}
    </main>
  )
}

function Numbers({ data, busy }) {
  const { totals: t, now, search } = data
  return (
    <div className={busy ? 'stats-body busy' : 'stats-body'}>
      <section className="stats-now" aria-label="Right now">
        <h2>{now.length ? `${now.length} ${now.length === 1 ? 'party' : 'parties'} on right now` : 'Nobody is partying right now'}</h2>
        {now.map((p, i) => (
          <p key={i}>
            <b>{p.people} {p.people === 1 ? 'person' : 'people'}</b>, {p.playing ? 'music on' : 'paused'}, {p.songs} {p.songs === 1 ? 'song' : 'songs'} so far, started {p.minutes < 90 ? `${p.minutes} min` : `${Math.round(p.minutes / 60)} h`} ago
          </p>
        ))}
      </section>
      <dl className="stats-tiles">
        {[['People', t.people, `${n(t.returning)} came back another day`], ['Parties started', t.parties, `${n(t.songs)} songs played`], ['Hours heard', t.hours, 'every listener counted'], ['Chat messages', t.messages, `${n(t.stickers)} stickers`], ['Website visitors', t.visitors, `${n(t.store)} went to the Play Store`], ['Times shared', t.shares, 'invites and recaps']].map(([name, v, hint]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{n(v)}</dd>
            <small>{hint}</small>
          </div>
        ))}
      </dl>
      {data.days.length > 1 && (
        <div className="stats-days">
          <Days title="People a day" days={data.days} field="people" unit={(v) => `${n(v)} ${v === 1 ? 'person' : 'people'}`} />
          <Days title="Parties a day" days={data.days} field="parties" unit={(v) => `${n(v)} ${v === 1 ? 'party' : 'parties'}`} />
          <Days title="Hours heard a day" days={data.days} field="hours" unit={(v) => `${n(v)} hours`} />
        </div>
      )}
      <div className="stats-lists">
        <Bars title="How far people get" rows={data.steps} hint={(r) => `${Math.round((r.count / Math.max(1, data.steps[0].count)) * 100)}%`} />
        <Bars title="Where visitors come from" rows={data.sources} hint={(r) => `${n(r.joined)} joined a party`} empty="No visitors yet." />
        <Bars title="Most played" rows={data.videos.map((v) => ({ ...v, label: v.title || v.name, href: `https://www.youtube.com/watch?v=${v.name}` }))} empty="No songs yet." />
        <Bars title="Stickers" rows={data.stickers.map((s) => ({ ...s, label: STICKERS[s.name] || s.name, art: STICKERS[s.name] && s.name }))} empty="No stickers yet." />
        <Bars title="Which app" rows={data.apps.map((a) => ({ ...a, label: a.name === 'web' ? 'Website' : a.name === 'app' ? 'Older app' : a.name }))} empty="Nobody yet." />
        <Bars title="What went wrong" rows={data.errors.map((e) => ({ ...e, label: PROBLEMS[e.name] || e.name }))} empty="Nothing. Lovely." />
      </div>
      {search && (
        <p className="soft">
          YouTube searches used today: <b>{n(search.used)} of {n(search.limit)}</b>. Repeats are free. The count starts over when the server restarts.
        </p>
      )}
      <details>
        <summary>Every day as a table</summary>
        <div className="stats-table">
          <table>
            <thead>
              <tr>{['Day', 'People', 'Website visitors', 'Parties', 'Songs', 'Hours'].map((h) => <th key={h}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {[...data.days].reverse().map((d) => (
                <tr key={d.day}>
                  <td>{dayName(d.day)}</td>
                  {['people', 'visitors', 'parties', 'songs', 'hours'].map((k) => <td key={k}>{n(d[k])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="soft">Days are Indian time. “People” are phones and browsers, so one person can count twice. Updated {data.at.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}.</p>
    </div>
  )
}

/** One column a day. Hover or tab to a day for its number; the best day carries its own. */
function Days({ title, days, field, unit }) {
  const max = Math.max(...days.map((d) => d[field]))
  const best = max > 0 ? days.findIndex((d) => d[field] === max) : -1
  return (
    <figure>
      <figcaption>{title}</figcaption>
      <div className="columns">
        {days.map((d, i) => (
          <span key={d.day} tabIndex={0} role="img" aria-label={`${dayName(d.day, true)}: ${unit(d[field])}`} data-tip={`${dayName(d.day, true)}: ${unit(d[field])}`}>
            {i === best && <b>{n(d[field])}</b>}
            <i style={{ height: `${max ? (d[field] / max) * 100 : 0}%` }} />
          </span>
        ))}
      </div>
      <p>
        <span>{dayName(days[0].day)}</span>
        <span>{dayName(days.at(-1).day)}</span>
      </p>
    </figure>
  )
}

function Bars({ title, rows, hint, empty }) {
  const max = Math.max(1, ...rows.map((r) => r.count))
  return (
    <section>
      <h2>{title}</h2>
      {!rows.length && <p className="soft">{empty}</p>}
      <ol>
        {rows.map((r) => (
          <li key={r.name}>
            {r.art && <Sticker of={r.art} size={30} />}
            <span className="grow">
              <span className="bar-name">
                {r.href ? <a href={r.href} target="_blank" rel="noreferrer">{r.label}</a> : <span>{r.label || r.name}</span>}
                <b>{n(r.count)}</b>
              </span>
              <i style={{ width: `${(r.count / max) * 100}%` }} />
              {hint && <small>{hint(r)}</small>}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
