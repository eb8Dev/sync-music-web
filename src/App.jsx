import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react'
import { path, subscribe } from './lib/route'
import Landing from './pages/Landing'
import Tips from './ui/Tips'

const PartyPage = lazy(() => import('./pages/PartyPage'))
const Stats = lazy(() => import('./pages/Stats'))

export default function App() {
  const here = useSyncExternalStore(subscribe, path)
  const invite = here.match(/^\/(?:j|join)\/([A-Za-z0-9]{6})\/?$/)
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [here])
  const landing = !invite && here !== '/start' && here !== '/stats'
  return (
    <>
      {landing ? (
        <Landing />
      ) : (
        <Suspense fallback={null}>
          {here === '/stats' ? <Stats /> : <PartyPage key={here} code={invite?.[1].toUpperCase()} />}
        </Suspense>
      )}
      <Tips />
    </>
  )
}
