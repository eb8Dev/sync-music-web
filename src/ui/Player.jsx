import { useEffect, useRef } from 'react'
import { positionAt, view } from '../lib/party'
import { SyncEngine } from '../lib/sync'

let api
function loadApi() {
  return (api ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT)
    window.onYouTubeIframeAPIReady = () => resolve(window.YT)
    const script = document.createElement('script')
    script.src = 'https://www.youtube.com/iframe_api'
    script.onerror = () => {
      api = null
      reject(new Error('YouTube is blocked'))
    }
    document.head.append(script)
  }))
}

const UNPLAYABLE = [2, 5, 100, 101, 150]

/** One YouTube player that follows the party's clock. Reports through onStatus. */
export default function Player({ party, room, onStatus, resumeRef }) {
  const spot = useRef(null)
  const core = useRef(null)

  useEffect(() => {
    const engine = new SyncEngine()
    let yt = null
    let timer
    let gone = false
    let loaded = null
    let ended = null
    let stuckSince = null
    let status = {}
    const report = (change) => {
      const next = { ...status, ...change }
      if (Object.keys(next).every((k) => next[k] === status[k])) return
      status = next
      onStatus(status)
    }
    const now = () => party.clock.now()
    const live = () => party.get().room
    const seek = (ms) => yt.seekTo(ms / 1000, true)

    const finish = (failed) => {
      const track = loaded
      if (!track || ended === track || live() && view(live()).current?.id !== track) return
      ended = track
      party.send('TRACK_ENDED', { trackId: track, failed }).catch(() => (ended = null))
    }
    const apply = () => {
      const r = live()
      if (!yt || !r) return
      const track = view(r).current
      const { isPlaying } = r.playback
      if (!track) {
        if (loaded) yt.stopVideo()
        loaded = null
        return report({ duration: 0, inSync: false, stuck: false, failed: false })
      }
      const at = positionAt(r.playback, now())
      if (loaded !== track.id) {
        loaded = track.id
        stuckSince = null
        engine.reset()
        report({ duration: track.durationMs || 0, inSync: false, stuck: false, failed: false })
        yt[isPlaying ? 'loadVideoById' : 'cueVideoById']({ videoId: track.videoId, startSeconds: at / 1000 })
      } else if (isPlaying) {
        if (![1, 3].includes(yt.getPlayerState())) resume()
      } else {
        yt.pauseVideo()
        seek(at)
      }
    }
    const resume = () => {
      const r = live()
      if (!yt || !r?.playback.isPlaying) return
      engine.reset()
      stuckSince = null
      report({ stuck: false })
      seek(positionAt(r.playback, now()) + engine.lead)
      yt.playVideo()
    }
    const watch = () => {
      const r = live()
      if (!yt?.getPlayerState || !r || !loaded) return
      const playing = yt.getPlayerState() === 1
      const duration = (yt.getDuration() || 0) * 1000
      if (duration) report({ duration })
      if (!r.playback.isPlaying) return void (stuckSince = null)
      if (!playing) {
        // The browser refused to autoplay, or someone paused it. Offer a way back in.
        stuckSince ??= Date.now()
        if (Date.now() - stuckSince > 2500 && yt.getPlayerState() !== 3 && !status.failed) report({ stuck: true, inSync: false })
        return
      }
      stuckSince = null
      const target = positionAt(r.playback, now())
      if (duration && target > duration - 1500) return report({ stuck: false })
      const to = engine.check(target, yt.getCurrentTime() * 1000, now())
      if (to !== null) seek(to)
      report({ stuck: false, failed: false, inSync: engine.inSync })
    }

    core.current = { apply, resume }
    resumeRef.current = resume
    const holder = document.createElement('div')
    spot.current.append(holder)
    const box = spot.current
    loadApi()
      .then((YT) => {
        if (gone) return
        const player = new YT.Player(holder, {
          width: '100%',
          height: '100%',
          host: 'https://www.youtube-nocookie.com',
          playerVars: { controls: 0, playsinline: 1, rel: 0, fs: 0, disablekb: 1, iv_load_policy: 3, origin: window.location.origin },
          events: {
            onReady: () => {
              if (gone) return
              yt = player
              apply()
              timer = setInterval(watch, 500)
            },
            onStateChange: ({ data }) => {
              if (data === 0) finish(false)
              if (data === 1 && live() && !live().playback.isPlaying) player.pauseVideo()
            },
            onError: ({ data }) => {
              report({ failed: true, inSync: false, stuck: false })
              if (UNPLAYABLE.includes(data)) finish(true)
            },
          },
        })
      })
      .catch(() => report({ failed: true }))
    const shown = () => !document.hidden && resume()
    document.addEventListener('visibilitychange', shown)
    return () => {
      gone = true
      clearInterval(timer)
      document.removeEventListener('visibilitychange', shown)
      yt?.destroy()
      box.replaceChildren()
    }
  }, [party, onStatus, resumeRef])

  const track = view(room).current?.id
  useEffect(() => core.current?.apply(), [track, room.playback])

  return <div ref={spot} className="yt" />
}
