import { log } from '../lib/events'
import { useEffect, useRef, useState } from 'react'
import { canFilm, makeFilm, SECONDS } from '../lib/film'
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

/** The clip, playing. Tap to make the file; tap again to send it, because browsers only allow sharing right after a tap. */
function Clip({ film, video, say }) {
  const canvas = useRef(null)
  const [progress, setProgress] = useState(null)
  const [file, setFile] = video
  useEffect(() => {
    let frame
    const ctx = canvas.current.getContext('2d')
    const started = performance.now()
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const draw = () => {
      film.paint(ctx, still ? 8.5 : ((performance.now() - started) / 1000) % SECONDS)
      if (!still) frame = requestAnimationFrame(draw)
    }
    if (progress === null) draw()
    return () => cancelAnimationFrame(frame)
  }, [film, progress])
  const make = async () => {
    setProgress(0)
    try {
      setFile(await film.record(canvas.current, setProgress))
    } catch {
      say('Couldn’t make the video in this browser. Take a screenshot instead.')
    }
    setProgress(null)
  }
  const send = async () => {
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: `Our party on Sync Music ${window.location.origin}` })
        return log('recap_video_shared')
      }
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name })
      a.click()
      log('recap_video_saved')
      setTimeout(() => URL.revokeObjectURL(a.href), 60000)
      say('Saved to your downloads')
    } catch (e) {
      if (e.name !== 'AbortError') say('Couldn’t share it. Try again.')
    }
  }
  return (
    <>
      <canvas ref={canvas} className="film" width={720} height={1280} role="img" aria-label="A ten second clip of your party" />
      <button className="pill gold" onClick={file ? send : make} disabled={progress !== null}>
        {progress !== null ? `Filming, ${Math.round(progress * 100)}%` : file ? 'Send the video' : 'Make it a video'}
      </button>
    </>
  )
}

export default function Recap({ state, say }) {
  const { recap, room, message } = state
  const [film, setFilm] = useState(null)
  const video = useState(null)
  const theme = room.themeIndex
  useEffect(() => {
    if (!(recap?.songs > 0) || !canFilm()) return
    let off = false
    makeFilm(recap, theme).then((f) => !off && setFilm(f), () => {})
    return () => (off = true)
  }, [recap, theme])
  return (
    <main className="center">
      {film ? (
        <Clip film={film} video={video} say={say} />
      ) : recap?.songs > 0 ? (
        <RecapCard recap={recap} paint={theme} />
      ) : (
        <>
          <Character name="Duo" width={300} mood="asleep" />
          <h1 className="big">That’s a wrap.</h1>
          <p className="soft">{message}</p>
        </>
      )}
      <button className={`pill ${film ? 'dark' : 'gold'}`} onClick={() => go('/start')}>
        Start another
      </button>
    </main>
  )
}
