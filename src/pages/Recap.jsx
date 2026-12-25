import { go } from '../lib/route'
import Character from '../ui/Character'
import { From } from '../ui/kit'
import Loop from '../ui/Loop'

export function RecapCard({ recap, paint }) {
  const { songs, people, minutes, reactions, topEmoji, topTrack, topDj, bestGuesser } = recap
  return (
    <section className="recap" data-paint={paint}>
      <div className="recap-loop">
        <Loop size={250} stroke={34} mood="synced" closed="#150a26" />
      </div>
      <h2>{recap.name}</h2>
      <p className="recap-count">{songs}</p>
      <p className="recap-line">{songs === 1 ? 'song, same second' : 'songs, same second'}</p>
      <p>
        {people} {people === 1 ? 'person' : 'people'}, {minutes} min{reactions > 0 && `, ${reactions} ${topEmoji || 'reactions'}`}
      </p>
      <dl>
        {topTrack && (
          <div className="wide">
            <dt>Song of the night</dt>
            <dd>{topTrack.title}</dd>
          </div>
        )}
        {topDj && (
          <div>
            <dd>
              <From who={`${topDj.avatar} ${topDj.name}`} />
            </dd>
            <dt>best aux, {topDj.score} hype</dt>
          </div>
        )}
        {bestGuesser && (
          <div>
            <dd>
              <From who={`${bestGuesser.avatar} ${bestGuesser.name}`} />
            </dd>
            <dt>best guesser, {bestGuesser.score} right</dt>
          </div>
        )}
      </dl>
      <footer>
        <img src="/logo.png" alt="" /> Sync Music
      </footer>
    </section>
  )
}

export default function Recap({ state, say }) {
  const { recap, room, message } = state
  const good = recap?.songs > 0
  const share = async () => {
    const text = `${recap.songs} songs, same second, with ${recap.people} people on Sync Music.`
    try {
      if (navigator.share) await navigator.share({ text, url: window.location.origin })
      else {
        await navigator.clipboard.writeText(`${text} ${window.location.origin}`)
        say('Copied')
      }
    } catch (e) {
      if (e.name !== 'AbortError') say('Couldn’t share it. Take a screenshot instead.')
    }
  }
  return (
    <main className="center">
      {good ? (
        <RecapCard recap={recap} paint={room.themeIndex} />
      ) : (
        <>
          <Character name="Duo" width={300} mood="asleep" />
          <h1 className="big">That’s a wrap.</h1>
          <p className="soft">{message}</p>
        </>
      )}
      {good && (
        <button className="pill gold" onClick={share}>
          Share it
        </button>
      )}
      <button className={`pill ${good ? 'dark' : 'gold'}`} onClick={() => go('/start')}>
        Start another
      </button>
    </main>
  )
}
